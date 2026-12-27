"""Evidence for the study planner's weights: how often each design question and concept is actually asked.

    uv run python scripts/plan_evidence.py          # writes sources/local/plan/evidence/{bank.json, EVIDENCE.md}

Source 1, the Hello Interview question bank (sources/local/hello-interview/premium/questions.json): every report carries
company, level and date, and some carry the candidate's own description of what was probed. Raw counts are biased:
one company (Meta) files about 40% of all reports, so a question Meta likes would dominate. The frequency index is
therefore company-normalised and mixed by target:

    share(q, c)  = recency- and level-weighted reports of q at company c / all such reports at c
    freq(q)      = sum over company groups g of  w_g * mean over companies c in g of share(q, c)

with groups and weights from sources/local/plan/config.json (`targets`), recency a half-life (`half_life_months`), and
senior-and-above reports weighted up. A concept's direct evidence is the same index computed over the reports whose
description mentions it (keyword lists below), on top of what it inherits from the questions that need it.

Source 2, external public reports (sources/local/plan/evidence/external.jsonl, collected by an agent from 1point3acres,
LeetCode Discuss, Glassdoor, GitHub compilations, with URL and date for each) is folded in the same way as one more
company group when present.

Coverage: the share of the target-weighted interview mass that falls on questions the deck has a topic for.
"""
from __future__ import annotations

import json
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from planner.inputs import config  # noqa: E402
from planner.inputs.evidence import CONCEPTS, SHRINK, mixed_index, report_weight, source_agreement  # noqa: E402
from planner.inputs.system_design import Tree  # noqa: E402

BANK = config.REPORT_BANK
EXTERNAL = config.EXTERNAL_REPORTS
OUT = config.EVIDENCE


DEFAULT_TARGETS = {
    "bytedance": {"weight": 0.35, "companies": ["TikTok", "ByteDance"]},
    "bigtech": {"weight": 0.45, "companies": ["Meta", "Google", "Amazon", "Microsoft", "Apple", "Netflix", "Uber", "Airbnb",
                                              "LinkedIn", "Stripe", "OpenAI", "Anthropic", "Databricks", "Snowflake",
                                              "DoorDash", "Salesforce", "Oracle", "Pinterest", "Snapchat", "Coinbase"]},
    "others": {"weight": 0.20, "companies": []},
}
SD_TYPES = {"SYSTEM_DESIGN", "OBJECT_ORIENTED_DESIGN"}
BYTEDANCE = ("TikTok", "ByteDance")
SENIOR = ("senior", "staff", "principal", "资深", "高级")
CAMPUS = ("intern", "实习", "校招", "new grad")
CONFIDENCE = {"high": 1.0, "medium": 0.7, "low": 0.4}


def new_meta() -> dict:
    return {"titles": set(), "reports": 0, "bytedance": 0, "last": ""}


def question_topics(tree: Tree) -> dict[str, str]:
    """Question slug -> the topic (or leaf) that teaches it; hand-reviewed aliases join."""
    slug_topic = {}
    for n in tree.sk.walk():
        if ".pre-" in n.id:
            continue  # a 先修 leaf keeps its old question's name but now lives under a concept topic
        m = re.match(r"^(qb|tt)\.(sd|lld)\.([a-z0-9-]+)(?:\.|$)", n.id)  # the question node, or a leaf under it
        if m:
            slug_topic.setdefault(m.group(3), tree.topic(n.id))
        m = re.match(r"^sd\.problem-breakdowns\.([a-z0-9-]+)(?:\.|$)", n.id)
        if m:
            slug_topic.setdefault("bd:" + m.group(1), tree.topic(n.id))
    alias_file = OUT / "aliases.json"  # same question, another name; reviewed by hand
    if alias_file.exists():
        for k, v in json.loads(alias_file.read_text(encoding="utf-8")).items():
            if not k.startswith("_") and v in tree.node:
                slug_topic[k] = tree.topic(v) if tree.node[v].children == [] else v
    return slug_topic


def tally_bank(bank: list[dict], slug_topic: dict, half: float, q_company: dict, c_company: dict, meta: dict) -> None:
    """Add every report of the bank to the per-company weights of questions and concepts."""
    for q in bank:
        if q["defaultInterviewType"] not in SD_TYPES:
            continue
        page = (q.get("detailsLink") or "").rsplit("/", 1)[-1]
        topic = slug_topic.get(q["slug"]) or (slug_topic.get("bd:" + page) if page else None)
        key = topic or f"uncovered:{q['slug']}"
        meta.setdefault(key, new_meta())
        meta[key]["titles"].add(q["title"])
        for r in q["upvotes"]:
            w = report_weight(r, half)
            q_company[r["company"]][key] += w
            meta[key]["reports"] += 1
            meta[key]["bytedance"] += r["company"] in BYTEDANCE
            meta[key]["last"] = max(meta[key]["last"], (r.get("approxAskedOn") or "")[:7])
            text = (r.get("description") or "").lower()
            for concept, kws in CONCEPTS.items():
                if any(k in text for k in kws):
                    c_company[r["company"]][concept] += w


def load_external() -> list[dict]:
    """The public reports collected by hand; cross-vendor duplicates are merged into one primary row."""
    if not EXTERNAL.exists():
        return []
    rows = []
    for line in EXTERNAL.read_text(encoding="utf-8").splitlines():
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError:
            pass
    return [e for e in rows if e.get("primary", True)]


def external_weight(e: dict, half: float) -> float:
    level = (e.get("level") or "").lower()
    r = {"approxAskedOn": (e.get("date") or "") + "-01" if e.get("date") else "",
         "level": "SENIOR" if any(k in level for k in SENIOR) else ""}
    w = report_weight(r, half) * CONFIDENCE.get(e.get("confidence"), 0.5)
    if e.get("campus") or any(k in level for k in CAMPUS):
        w *= 0.5  # campus and intern loops ask less design
    return w


def external_topics(e: dict) -> list[str]:
    topics = e.get("topics_union") or e.get("topics") or []
    q = re.sub(r"\s+", " ", (e.get("question") or "").lower()).strip()
    if not topics and re.match(r"(system design: )?design\b", q) and not re.search(r"hidden|not given|not stated|not named", q):
        topics = ["uncovered:ext:" + q[:80]]  # a named design prompt we have no topic for still counts
    return topics


def tally_external(external: list[dict], half: float, q_company: dict, q_ext: dict, c_company: dict, meta: dict) -> None:
    for e in external:  # each public report counts once for its company, like a bank report
        company = e.get("company") or "unknown"
        w = external_weight(e, half)
        topics = external_topics(e)
        for t in topics:  # one report is one unit, shared by the topics it names
            q_company[company][t] += w / len(topics)
            q_ext[company][t] += w / len(topics)
            meta.setdefault(t, new_meta())
            if t.startswith("uncovered:"):
                meta[t]["titles"].add(e.get("question") or "")
            meta[t]["reports"] += 1
            meta[t]["bytedance"] += company in BYTEDANCE
            meta[t]["last"] = max(meta[t]["last"], e.get("date") or "")
        for t in e.get("concepts_union") or e.get("concepts") or []:
            c_company[company][t] += w


def eighty_percent(questions: list) -> int:
    """How many of the most-asked questions it takes to reach 80% of the asking."""
    cum = 0.0
    for i, (_, v) in enumerate(questions):
        cum += v["freq"]
        if cum >= 0.8:
            return i + 1
    return 0


def evidence_markdown(out: dict, tree: Tree, targets: dict, used: dict, half: float) -> str:
    qs, agreement = list(out["questions"].items()), out["method"]["agreement"]
    n_external = out["method"]["external_reports"]
    lines = ["# 系统设计考频证据", "",
             f"题库系统设计与面向对象设计报告 {out['method']['bank_reports']} 条，外部公开报告 {n_external} 条（跨站重复已合并）。",
             *([f"**两路数据是否一致：** 两边都出现的 {agreement['n']} 个主题，排名的 Spearman 相关 {agreement['rho']:.2f}；"
                f"题库前 20 里有 {agreement['top20_overlap']} 个也在外部前 20。"] if agreement else []),
             f"按公司归一化后按目标混合：" + "，".join(f"{g} {s['weight']:.0%}（{used.get(g, {}).get('companies', 0)} 家公司有数据）" for g, s in targets.items()) + "。",
             f"时间半衰期 {half:.0f} 个月，Senior 及以上报告权重 1.2；每家公司的分布向整体分布收缩（经验贝叶斯，伪计数 {SHRINK:.0f}）。", "",
             f"**覆盖率：** 按这个口径，deck 里已有主题的题目占全部面试考频的 {out['coverage']:.1%}。",
             f"**二八：** 考频最高的 {eighty_percent(qs)} 道题（共 {len(qs)} 道）占 80%。", "", "## 考频前 30 的题", "",
             "| 排名 | 主题 / 题 | 考频占比 | 报告数 | 字节/TikTok | 最近 |", "|---|---|---|---|---|---|"]
    for i, (k, v) in enumerate(qs[:30], 1):
        name = tree.title(k) if k in tree.node else "（未覆盖）" + v["titles"][0] if v["titles"] else k
        lines.append(f"| {i} | {name} | {v['freq']:.2%} | {v['reports']} | {v['bytedance']} | {v['last']} |")
    unc = [(k, v) for k, v in qs if k.startswith("uncovered:")][:15]
    lines += ["", "## 考频高但 deck 里没有的题", ""] + [f"- {v['titles'][0] if v['titles'] else k}：{v['freq']:.2%}，{v['reports']} 条报告" for k, v in unc]
    lines += ["", "## 报告里直接点名的概念（按同样口径）", ""] + [f"- {tree.title(k) if k in tree.node else k}：{v:.1%}" for k, v in list(out["concepts"].items())[:20]]
    return "\n".join(lines) + "\n"


def main() -> int:
    cfg = config.load()
    targets = cfg.get("targets") or DEFAULT_TARGETS
    half = float(cfg.get("half_life_months", 18))
    tree = Tree()
    bank = json.loads(BANK.read_text(encoding="utf-8"))
    q_company = defaultdict(lambda: defaultdict(float))
    c_company = defaultdict(lambda: defaultdict(float))
    q_ext = defaultdict(lambda: defaultdict(float))
    meta = {}
    tally_bank(bank, question_topics(tree), half, q_company, c_company, meta)
    q_bank = {c: dict(v) for c, v in q_company.items()}
    external = load_external()
    tally_external(external, half, q_company, q_ext, c_company, meta)
    qfreq, used = mixed_index(q_company, targets)
    agreement = source_agreement(mixed_index(q_bank, targets)[0], mixed_index(q_ext, targets)[0]) if q_ext else None
    cfreq, _ = mixed_index(c_company, targets)
    total = sum(qfreq.values()) or 1.0
    covered = sum(v for k, v in qfreq.items() if not k.startswith("uncovered:"))
    out = {
        "method": {"targets": targets, "half_life_months": half, "senior_weight": 1.2, "groups_used": used,
                   "bank_reports": sum(len(q["upvotes"]) for q in bank if q["defaultInterviewType"] in SD_TYPES),
                   "external_reports": len(external), "agreement": agreement},
        "coverage": covered / total,
        "questions": {k: {"freq": v / total, "reports": meta[k]["reports"], "bytedance": meta[k]["bytedance"], "last": meta[k]["last"],
                          "titles": sorted(meta[k]["titles"])[:3]} for k, v in sorted(qfreq.items(), key=lambda kv: -kv[1])},
        "concepts": {k: v / (sum(cfreq.values()) or 1) for k, v in sorted(cfreq.items(), key=lambda kv: -kv[1])},
    }
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "bank.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "EVIDENCE.md").write_text(evidence_markdown(out, tree, targets, used, half), encoding="utf-8")
    n80 = eighty_percent(list(out["questions"].items()))
    print(f"coverage {out['coverage']:.1%} · top {n80}/{len(out['questions'])} questions = 80% · external {len(external)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
