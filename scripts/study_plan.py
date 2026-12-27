"""Daily study plan: score every topic and leaf, summarise yesterday, deal the next cards into Anki, draw the dashboard.

    uv run python scripts/study_plan.py report          # compute and write the report + dashboard, change nothing in Anki
    uv run python scripts/study_plan.py daily           # report, then rebuild the 今日计划 deck and its report card
                                                        # (config `plan_deck: false`: no such deck; the other daily decks are still dealt)
    uv run python scripts/study_plan.py deep            # deal 系统设计高频题 again, nothing else
    uv run python scripts/study_plan.py serve --host <tailnet ip> [--minutes 30]   # the dashboard, live, then stop

The model is trellis/plan.py (weight x not-yet-held x readiness). This script is the adapter: it reads the merged
skeleton and its cards, pulls card states and review logs from AnkiConnect, and feeds them in. Topics are the
skeleton's deck groups (one Anki deck each); TikTok questions are one topic each. A question's weight is how often it
is reported (summaries carry 「报告 N 次」), with a bonus for the classic ten; concepts inherit weight through three kinds
of edge: a question's `requires`, the 八股 a question's map card links ([[node]]), and the cross-question patterns
that list it. Personal boosts live in sources/local/plan/config.json.

Outputs stay local (personal study data): sources/local/plan/{state.json, history.jsonl, report.html, index.html}.
In Anki: the deck 今日计划 with 0 今日报告 / 1 弱项补强 / 2 概念与技术 / 3 题目与整轮; studied cards go back to their own
deck tagged 今日计划::已学; the report card is reset to new each day so it is the first thing shown.
"""
from __future__ import annotations

import fcntl
import html
import json
import math
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import zipfile
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))
import challenge  # noqa: E402
import daily_extra  # noqa: E402
import company_deck  # noqa: E402
import deep_dive  # noqa: E402
import plan_sprint  # noqa: E402
import quick_plan  # noqa: E402
from planner.inputs import collection, config, system_design  # noqa: E402
from planner.model import exam
from planner.model import sprint as sprint_model
from planner.model import log as review_log  # noqa: E402
from planner.model.day import capped, into_sessions, topic_boost  # noqa: E402
from trellis import exam_points  # noqa: E402
from trellis.anki import invoke as call  # noqa: E402
from trellis.plan import FIRST_PASS_MAX, HELD_CARDS, READ_UNIT, coverage_by_domain, coverage_order, essence_cards, plan, prereq_layers  # noqa: E402

OUT = config.PLAN
DECK = "1 今日计划"
PLAN_PRESET = "今日计划"  # the preset kept its name when the deck got its number
OLD_DECK = "今日 100（面试轮廓）"
DONE_TAG = "今日计划::已学"
REPORT_TAG = "plan::report"
WEAK_PART = "0 弱项补强"  # sorts before 0 昨天没学完 and every sitting
QUICK_PART = "0 速刷错题"  # after those two, before every sitting
STAGES = {"s00": "1 弱项补强", "s05": "3 题目与整轮", "s07": "3 题目与整轮", "s08": "3 题目与整轮"}
STAGE_DEFAULT = "2 概念与技术"
SUBJECT_DECK = daily_extra.SUBJECT_DECK[daily_extra.SD_ROOT]


@dataclass
class Dealt:
    """What today's deal came to, for the dashboard's numbers."""
    in_deck: set[str] = field(default_factory=set)   # cards sitting in the plan deck now
    pool: set[str] | None = None                     # what the plan can deal
    today: list[str] | None = None                   # what Anki deals today: the stages in deck order, up to the daily limit


LEARNED = 0.58  # mastery of a card just learned and past its first few-day interval


def coverage_metrics(inputs, p, gen, cfg, dealt: Dealt) -> dict | None:
    """The numbers the dashboard leads with, all measured on exam points."""
    if not inputs.exam:
        return None
    tree = inputs.tree
    pts, model, q_freq = inputs.exam.points, inputs.exam.model, inputs.exam.q_freq
    m = p.card_mastery
    held = model.mastery(m)
    total = sum(model.weight.get(k, 0.0) for k in held) or 1.0
    touched = {k for cid, ks in pts.card.items() if m.get(cid, 0.0) > 0 for k in ks}
    after = dict(m)
    for cid in (dealt.today if dealt.today is not None else p.picked):
        after[cid] = max(after.get(cid, 0.0), LEARNED)
    n = model.teaching_cached()
    # the cheapest way to 80%: points by what they would add per card still to learn
    rest = []
    for k, v in held.items():
        w = model.weight.get(k, 0.0)
        cost = max(1, round((1 - v) * min(HELD_CARDS, n[k])))
        rest.append((w * (1 - v) / cost, w * (1 - v), cost))
    rest.sort(key=lambda r: -r[0])
    cov, need = p.held, 0
    for _, gain, cost in rest:
        if cov >= 0.8:
            break
        cov += gain / total
        need += cost
    rows = []
    for q, f in q_freq.items():
        needs, own = pts.needs.get(q, []), pts.own.get(q, [])
        items = [(n_["kp"], exam_points.ROLE.get(n_["role"], 0.6), n_["role"]) for n_ in needs] + \
                [(o["id"], exam_points.ROLE.get(o.get("role"), 0.6), o.get("role")) for o in own]
        z = sum(r for _, r, _ in items)
        if not z or not f or q in exam.NOT_A_QUESTION:
            continue
        ready = sum(r * held.get(k, 0.0) for k, r, _ in items) / z
        missing = sorted((k for k, _, role in items if role == "必讲" and held.get(k, 0.0) < 0.5 and k in pts.meta and k not in exam_points.META),
                         key=lambda k: -model.weight.get(k, 0.0))
        rows.append({"id": q, "title": tree.title(q), "f": f, "ready": ready, "miss": [pts.meta[k]["title"] for k in missing[:3]],
                     "n_miss": len(missing), "n_must": sum(1 for _, _, role in items if role == "必讲")})
    rows.sort(key=lambda r: -r["f"])
    fz = sum(r["f"] for r in rows) or 1.0
    daily = int(cfg.get("daily_new", 35))
    return {"covered": p.held, "touched": sum(model.weight.get(k, 0.0) for k in touched) / total,
            "after_today": model.coverage(after), "to80_cards": need, "to80_days": math.ceil(need / max(1, daily)), "daily_new": daily,
            "ready": sum(r["f"] * r["ready"] for r in rows) / fz, "ready_n": sum(1 for r in rows if r["ready"] >= 0.6), "ready_total": len(rows),
            "representatives": (gen["representatives"][-1] if gen and gen.get("representatives") else None), "questions": rows[:30]}


def card_worth(inputs, p, dealt: Dealt, n: int = 40) -> list[dict] | None:
    """The cards worth most to learn next, in information terms.

    A point's spread is the Shannon entropy, in bits, of the questions that need it, weighted by how often each is asked: 0 when
    one question needs it, higher the more evenly many frequent questions lean on it. A card's spread is the weighted mean over
    its points. Worth = coverage added per unit of reading x (1 + spread): a card that teaches something many questions share,
    briefly, comes first."""
    if not inputs.exam:
        return None
    cards, titles, picked = inputs.cards, inputs.titles, dealt.in_deck
    pts, model = inputs.exam.points, inputs.exam.model
    held = model.mastery(p.card_mastery)
    teaching = model.teaching_cached()
    spread, need = inputs.exam.bits, inputs.exam.need
    rows, total = [], sum(model.weight.values()) or 1.0
    for c in cards:
        ks = [k for k in pts.card.get(c.id, []) if k not in exam_points.META]
        if not ks or p.card_mastery.get(c.id, 0.0) > 0 or c.length > FIRST_PASS_MAX or c.id not in (dealt.pool if dealt.pool is not None else {c.id}):
            continue
        share = [1.0 if i == 0 else 0.5 for i in range(len(ks))]
        parts = [model.weight.get(k, 0.0) * s / max(1.0, min(HELD_CARDS, teaching[k])) * (1 - held.get(k, 0.0)) for k, s in zip(ks, share)]
        gain = sum(parts) / total
        if gain <= 0:
            continue
        bits = sum(g * spread(k) for g, k in zip(parts, ks)) / sum(parts)
        cost = 1 + c.length / READ_UNIT
        rows.append({"id": c.id, "title": titles.get(c.id, c.id), "point": pts.meta[ks[0]]["title"], "topic": c.topic, "gain": gain, "chars": c.length, "bits": bits,
                     "questions": len(need[ks[0]]), "score": gain / cost * (1 + bits), "today": c.id in picked})
    rows.sort(key=lambda r: -r["score"])
    seen_points, best = set(), []  # one card per primary point: the same point again adds little, so a list of twenty QPS cards says nothing
    for r in rows:
        if r["point"] not in seen_points:
            seen_points.add(r["point"])
            best.append(r)
    return best[:n]


def exam_point_rows(inputs, p) -> dict | None:
    """Per point: its weight, the learner's mastery, which questions need it and in what role."""
    if not inputs.exam:
        return None
    tree = inputs.tree
    pts, w, teach = inputs.exam.points, inputs.exam.weight, inputs.exam.teach
    held = exam.mastery(pts, p.card_mastery)
    req = exam.required_by(pts)
    total = sum(w.values()) or 1.0
    q_weight = lambda q: p.topics[q].weight if q in p.topics else 0.0
    rows = {}
    for k, meta in pts.meta.items():
        if k not in held or k not in teach:
            continue
        qs = sorted(req.get(k, []), key=lambda r: -q_weight(r[0]))
        n = Counter(r[1] for r in qs)
        share = w[k] / total
        rows[k] = {"id": k, "title": meta["title"], "kind": meta.get("kind", ""), "core": bool(meta.get("core")), "own": meta["topic"] in pts.needs,
                   "w": share, "m": held[k], "p": share * (1 - held[k]), "n": [n["必讲"], n["追问"], n["加分"]],
                   "q": [[q, tree.title(q) if q in tree.node else q, role, why] for q, role, why in qs[:6]],
                   "cards": round(sum(teach[k].values()))}
    by_topic = defaultdict(list)
    for k in rows:
        for t in teach[k]:
            by_topic[t].append(k)
    for ks in by_topic.values():
        ks.sort(key=lambda k: -rows[k]["w"])
    order = sorted((k for k in rows if not rows[k]["own"]), key=lambda k: -rows[k]["w"])  # points that several questions share
    acc, n80 = 0.0, len(order)
    z = sum(rows[k]["w"] for k in order) or 1.0
    for i, k in enumerate(order):
        acc += rows[k]["w"] / z
        if acc >= 0.8:
            n80 = i + 1
            break
    top = sorted((k for k in rows if not rows[k]["own"] and k not in exam_points.META), key=lambda k: -rows[k]["p"])[:40]
    return {"rows": rows, "byTopic": dict(by_topic), "top": top, "n80": n80, "n": len(order),
            "questions": len(pts.needs), "cards": sum(1 for ks in pts.card.values() if ks)}


# ---------------------------------------------------------------- Anki state


# ---------------------------------------------------------------- report


def svg_bars(rows: list[tuple[str, float, float]], width=340) -> str:
    """One bar per group: dark = held (weight-averaged mastery), light = seen."""
    h = 22 * len(rows) + 8
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {h}" style="width:100%">']
    for i, (label, held, seen) in enumerate(rows):
        y = 4 + i * 22
        out.append(f'<text x="0" y="{y + 13}" font-size="11" fill="currentColor">{html.escape(label[:9])}</text>')
        x0, w = 118, width - 160
        out.append(f'<rect x="{x0}" y="{y + 3}" width="{w}" height="12" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12))"/>')
        out.append(f'<rect x="{x0}" y="{y + 3}" width="{w * seen:.1f}" height="12" rx="3" style="fill:var(--accent,#3b6fd4);opacity:.35"/>')
        out.append(f'<rect x="{x0}" y="{y + 3}" width="{w * held:.1f}" height="12" rx="3" style="fill:var(--accent,#3b6fd4)"/>')
        out.append(f'<text x="{width - 2}" y="{y + 13}" font-size="11" text-anchor="end" fill="currentColor">{held * 100:.0f}%</text>')
    out.append("</svg>")
    return "".join(out)


def svg_pareto(curve, held, width=340, height=150) -> str:
    pad = 26
    pts = [(0, 0)] + curve
    path = " ".join(f"{pad + x * (width - pad - 6):.1f},{height - pad - y * (height - pad - 6):.1f}" for x, y in pts)
    x80 = next((x for x, y in curve if y >= 0.8), 1.0)
    gx = pad + x80 * (width - pad - 6)
    gy = height - pad - 0.8 * (height - pad - 6)
    hy = height - pad - held * (height - pad - 6)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" style="width:100%">'
            f'<polyline points="{path}" fill="none" stroke-width="2" style="stroke:var(--accent,#3b6fd4)"/>'
            f'<line x1="{pad}" y1="{gy:.1f}" x2="{gx:.1f}" y2="{gy:.1f}" stroke-dasharray="3 3" stroke="currentColor" opacity=".5"/>'
            f'<line x1="{gx:.1f}" y1="{gy:.1f}" x2="{gx:.1f}" y2="{height - pad}" stroke-dasharray="3 3" stroke="currentColor" opacity=".5"/>'
            f'<line x1="{pad}" y1="{hy:.1f}" x2="{width - 6}" y2="{hy:.1f}" stroke-width="1.5" style="stroke:#e0a030"/>'
            f'<text x="{gx + 4:.1f}" y="{gy - 4:.1f}" font-size="10" fill="currentColor">{x80 * 100:.0f}% 的卡覆盖 80% 权重</text>'
            f'<text x="{width - 8}" y="{hy - 4:.1f}" font-size="10" text-anchor="end" style="fill:#e0a030">已掌握 {held * 100:.0f}%</text>'
            f'<text x="{pad}" y="{height - 8}" font-size="10" fill="currentColor">卡片（按重要度排序）→</text></svg>')


def reasons(tree, s, edges_in, edges_out, rank) -> str:
    out = [f"权重第 {rank}"]
    if edges_in:
        out.append(f"{len(edges_in)} 道题依赖它")
    if s.readiness < 0.8 and edges_out:
        out.append("先修未稳")
    out.append(f"掌握 {s.mastery * 100:.0f}%")
    return " · ".join(out)


def render_report(inputs, p, cfg, traces, logs, picks_by_stage, now) -> tuple[str, str, dict]:
    tree, cards, titles, edges = inputs.tree, inputs.cards, inputs.titles, inputs.edges
    now_ms = int(now.timestamp() * 1000)
    a1, a7 = review_log.activity(logs, now_ms, 1), review_log.activity(logs, now_ms, 7)
    st = review_log.streak(logs, now)
    by_top = defaultdict(list)
    for t, s in p.topics.items():
        by_top[tree.top(t)].append(s)
    bars = []
    for top in tree.sk.roots:
        ss = by_top.get(top.id, [])
        w = sum(s.weight for s in ss) or 1e-9
        held = sum(s.weight * s.mastery for s in ss) / w
        seen = sum(s.seen for s in ss) / max(1, sum(s.cards for s in ss))
        bars.append((re.sub(r"[（(].*", "", top.title), held, seen))
    ranked = sorted(p.topics.values(), key=lambda s: -s.weight)
    rank = {s.topic: i + 1 for i, s in enumerate(ranked)}
    ins, outs = defaultdict(list), defaultdict(list)
    for e in edges:
        ins[e.dst].append(e.src)
        outs[e.src].append(e.dst)
    nxt = sorted(p.topics.values(), key=lambda s: -s.value)[:6]
    weak_cards = [c for c in a7["again_cards"]][:8]
    # weak = what the reviews say, not what is still unseen: a topic's forget rate over the last 14 days
    since = now_ms - 14 * review_log.DAY_MS
    rev_by_topic = defaultdict(lambda: [0, 0])
    topic_of = {c.id: c.topic for c in cards}
    for cid, log in logs.items():
        for r in log:
            if r["id"] >= since and cid in topic_of:
                rev_by_topic[topic_of[cid]][0] += 1
                rev_by_topic[topic_of[cid]][1] += r["ease"] == 1
    weak_topics = sorted(((t, n, a) for t, (n, a) in rev_by_topic.items() if n >= 3 and a / n >= 0.15),
                         key=lambda x: -x[2] / x[1])[:5]
    seen_all = sum(1 for t in traces.values() if t.reps)
    stage_counts = {k: len(v) for k, v in picks_by_stage.items()}
    due = len(call("findCards", query=f'("deck:系统设计" OR "deck:{DECK}") is:due')) if picks_by_stage is not None else 0

    head = (f"<b>今日计划 · {now:%m-%d}</b><br>考点覆盖 <b>{p.held * 100:.1f}%</b> · 已见 {seen_all}/{len(cards)} 张"
            f" · 连续 {st} 天")
    body = [f"<p><b>昨天：</b>复习 {a1['reviews']} 次，新学 {a1['new']} 张，按「忘记」{a1['again']} 次，约 {a1['minutes']} 分钟。"
            f"近 7 天复习 {a7['reviews']} 次，忘记率 {a7['again'] / max(1, a7['reviews']) * 100:.0f}%。</p>",
            f"<p><b>今天：</b>到期复习约 {due} 张；新卡每天 {cfg.get('daily_new', 35)} 张，按这个顺序发："
            + "、".join(f"{k[2:]} {v}" for k, v in sorted(stage_counts.items())) + "。</p>",
            "<p><b>各部分掌握度</b>（深色已掌握，浅色已见过）</p>", svg_bars(bars),
            "<p><b>二八曲线</b>：按重要度排卡片，前多少张卡覆盖多少面试权重</p>", svg_pareto(p.pareto, p.held),
            "<p><b>现在最值得学的主题</b></p><ul>"]
    for s in nxt:
        body.append(f"<li><b>{html.escape(tree.title(s.topic))}</b>：{reasons(tree, s, ins[s.topic], outs[s.topic], rank[s.topic])}</li>")
    body.append("</ul>")
    body.append("<p><b>薄弱</b></p><ul>")
    for cid in weak_cards:
        body.append(f"<li>最近忘过：{html.escape(titles.get(cid, cid))}</li>")
    for t, n, a in weak_topics:
        body.append(f"<li>忘记率偏高：{html.escape(tree.title(t))}（近 14 天 {a}/{n}）</li>")
    if not weak_cards and not weak_topics:
        body.append("<li>近 7 天没有按过「忘记」。</li>")
    if a7["reviews"] >= 100 and a7["again"] / a7["reviews"] < 0.03:
        body.append("<li>复习了很多次却几乎不忘，更可能是在认答案而不是在回忆：先出声说出答案再翻面，说不完整就按「忘记」。</li>")
    body.append("</ul>")
    summary = {"date": now.strftime("%Y-%m-%d"), "held": round(p.held, 4), "seen": seen_all, "cards": len(cards),
               "reviews_1d": a1["reviews"], "again_1d": a1["again"], "new_1d": a1["new"], "minutes_1d": a1["minutes"],
               "streak": st, "picked": sum(stage_counts.values())}
    # the same facts, structured, for the dashboard
    first = [i for k in sorted(picks_by_stage) for i in picks_by_stage[k]][:1]
    lead_topic = next((c.topic for c in cards if first and c.id == first[0]), nxt[0].topic if nxt else None)
    lead = p.topics.get(lead_topic)
    brief.clear()
    brief.update({
        "lead": {"id": lead.topic, "title": tree.title(lead.topic), "rank": rank[lead.topic], "users": len(set(ins[lead.topic])),
                 "mastery": lead.mastery, "boosted": tree.top(lead.topic) == "s00"} if lead else None,
        "next": [{"id": s.topic, "title": tree.title(s.topic), "group": re.sub(r"[（(].*", "", tree.title(tree.top(s.topic))),
                  "rank": rank[s.topic], "users": len(set(ins[s.topic])), "mastery": s.mastery, "readiness": s.readiness,
                  "boosted": tree.top(s.topic) == "s00"} for s in nxt],
        "stages": {k[2:]: v for k, v in sorted(stage_counts.items())},
        "weak": [{"kind": "forgot", "title": titles.get(cid, cid)} for cid in weak_cards]
                + [{"kind": "rate", "title": tree.title(t), "n": n, "a": a} for t, n, a in weak_topics],
        "recognising": a7["reviews"] >= 100 and a7["again"] / max(1, a7["reviews"]) < 0.03,
        "yesterday": a1, "week": {k: a7[k] for k in ("reviews", "again", "new", "minutes")}, "streak": st, "due": due,
        "daily_new": cfg.get("daily_new", 35),
    })
    return head, "".join(body), summary


brief: dict = {}


# ---------------------------------------------------------------- dashboard


daily_activity: list[dict] = []


def dashboard(inputs, p, cfg, history, gen, dealt: Dealt) -> str:
    tree, cards, titles, edges = inputs.tree, inputs.cards, inputs.titles, inputs.edges
    ev = inputs.evidence or {}
    ev_q = {k: {"freq": v["freq"], "reports": v["reports"], "bytedance": v["bytedance"], "last": v["last"]}
            for k, v in ev.get("questions", {}).items()}
    for k, v in ev.get("concepts", {}).items():
        ev_q.setdefault(k, {})["named"] = v
    leaves = defaultdict(list)
    for c in cards:
        leaves[c.topic].append(c)
    topics = []
    for t, s in p.topics.items():
        ls = defaultdict(list)
        for c in leaves[t]:
            ls[c.leaf].append(c)
        topics.append({
            "id": t, "title": tree.title(t), "top": tree.top(t), "topTitle": tree.title(tree.top(t)),
            "weight": s.weight, "mastery": s.mastery, "progress": s.progress, "readiness": s.readiness, "value": s.value,
            "cards": s.cards, "seen": s.seen,
            "leaves": [{"id": l, "title": tree.title(l), "cards": len(cs),
                        "mastery": sum(p.card_mastery[c.id] for c in cs) / len(cs),
                        "value": sum(p.card_value[c.id] for c in cs),
                        "freq": sum(c.freq for c in cs) / len(cs), "difficulty": sum(c.difficulty for c in cs) / len(cs)}
                       for l, cs in ls.items()],
            "evidence": (ev_q.get(t) or {}),
        })
    data = {"topics": topics, "edges": [{"src": e.src, "dst": e.dst, "s": e.strength, "kind": e.kind} for e in edges],
            "pareto": p.pareto, "held": p.held, "generality": gen, "points": exam_point_rows(inputs, p), "worth": card_worth(inputs, p, dealt), "metrics": coverage_metrics(inputs, p, gen, cfg, dealt), "history": history, "activity": daily_activity, "brief": brief,
            "picked": [{"id": cid, "title": titles.get(cid, cid)} for cid in p.picked],
            "pickedTopics": sorted({c.topic for c in cards if c.id in set(p.picked)}),
            "method": {"coverage": ev.get("coverage"), "bank_reports": ev.get("method", {}).get("bank_reports"),
                       "external_reports": ev.get("method", {}).get("external_reports"), "agreement": ev.get("method", {}).get("agreement")}}
    tpl = (ROOT / "scripts/study_plan.html").read_text(encoding="utf-8")
    return tpl.replace("/*DATA*/null", json.dumps(data, ensure_ascii=False))


# ---------------------------------------------------------------- Anki deck


def built_decks() -> dict[str, str]:
    folder = Path(tempfile.mkdtemp(prefix="plan-build-"))
    apkg = folder / "s.apkg"
    r = subprocess.run(["uv", "run", "trellis", "--domain", system_design.DOMAIN, "build", "-o", str(apkg)], cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-400:])
    with zipfile.ZipFile(apkg) as z:
        z.extract("collection.anki2", folder)
    db = sqlite3.connect(folder / "collection.anki2")
    decks = {int(k): v["name"] for k, v in json.loads(db.execute("select decks from col").fetchone()[0]).items()}
    deck_of = dict(db.execute("select nid, did from cards"))
    out = {}
    for nid, tags in db.execute("select id, tags from notes"):
        ident = next((t[4:] for t in tags.split() if t.startswith("id::")), None)
        out[ident] = decks[deck_of[nid]]
    db.close()
    shutil.rmtree(folder, ignore_errors=True)
    return out


def release(p, anki) -> None:
    """Studied cards go back to their own deck, tagged; unstudied ones the plan no longer wants go back too."""
    home = built_decks()
    want = set(p.picked)
    back, done_notes = defaultdict(list), []
    for i, c in anki.items():
        if not c["deckName"].startswith((DECK, OLD_DECK)):
            continue
        if c["reps"]:
            back[home[i]].append(c["cardId"])
            done_notes.append(c["note"])
        elif i not in want:
            back[home[i]].append(c["cardId"])
    if done_notes:
        call("addTags", notes=done_notes, tags=DONE_TAG)
    for deck, ids in back.items():
        call("changeDeck", cards=ids, deck=deck)


def deal(picked_stage: dict[str, list[str]], anki):
    for stage, ids in picked_stage.items():
        cids = [anki[i]["cardId"] for i in ids if i in anki]
        if cids:
            call("changeDeck", cards=cids, deck=f"{SUBJECT_DECK}::{stage}")


def report_card(head: str, body: str):
    found = call("findNotes", query=f'"tag:{REPORT_TAG}"')
    deck = f"{DECK}::0 今日报告"
    fields = {"Question": head, "Answer": body, "Crumb": "今日计划"}
    if found:
        nid = found[0]
        call("updateNoteFields", note={"id": nid, "fields": fields})
        cards = call("findCards", query=f'"tag:{REPORT_TAG}"')
        call("changeDeck", cards=cards, deck=deck)
        call("forgetCards", cards=cards)
    else:
        call("createDeck", deck=deck)
        call("addNote", note={"deckName": deck, "modelName": "Trellis QA", "fields": fields, "tags": [REPORT_TAG],
                              "options": {"allowDuplicate": True}})


def preset(cfg):
    names = [d for d in call("deckNames") if daily_extra.in_daily(d)]
    # yesterday's groups and any retired parts: every sub-deck left empty after the deal goes
    empty = sorted((d for d in names if d not in daily_extra.DAILY and not call("findCards", query=f'"deck:{d}"')), key=len, reverse=True)
    if empty:
        call("deleteDecks", decks=empty, cardsToo=True)
        names = [d for d in names if d not in empty]
    plan_deck = cfg.get("plan_deck", True)
    if not cfg.get("lc_deck", True):  # Chi 2026-11-21: 算法模式识别 is the algorithm deck, 今日算法 goes
        drop_daily_deck(daily_extra.LC_DECK)
        names = [d for d in names if d != daily_extra.LC_DECK and not d.startswith(daily_extra.LC_DECK + "::")]
    if not cfg.get("lld_deck", True):
        drop_daily_deck(daily_extra.LLD_DECK)
        names = [d for d in names if d != daily_extra.LLD_DECK and not d.startswith(daily_extra.LLD_DECK + "::")]
    if not plan_deck:  # Chi 2026-11-21: no 今日计划 deck, he studies the decks themselves
        drop_plan_deck()
        names = [d for d in names if d != DECK and not d.startswith(DECK + "::")]
        # a daily preset to clone from, should one be missing
        current = call("getDeckConfig", deck=next((d for d in (daily_extra.LC_DECK, daily_extra.LLD_DECK, daily_extra.DEEP_DECK) if d in names), "系统设计"))
    else:
        current = call("getDeckConfig", deck=DECK)
        if current["name"] != PLAN_PRESET:
            cid = call("cloneDeckConfigId", name=PLAN_PRESET, cloneFrom=call("getDeckConfig", deck="系统设计")["id"])
            call("setDeckConfigId", decks=names, configId=cid)
            current = call("getDeckConfig", deck=DECK)
        parts = list(daily_extra.SUBJECT_DECK.values())
        # only what is outside the subject parts: resetting those too would lose their own limits and clone a new preset on every run
        call("setDeckConfigId", decks=[d for d in names if d.split("::")[0] == DECK and not any(d == x or d.startswith(x + "::") for x in parts)],
             configId=current["id"])
    # each subject has its own limit; the top deck only adds them up
    presets_file = OUT / "presets.json"
    known = json.loads(presets_file.read_text(encoding="utf-8")) if presets_file.exists() else {}
    for prefix in [*daily_extra.SUBJECT_DECK.values(), daily_extra.DEEP_DECK]:
        name = prefix.split("::")[-1]
        title = re.sub(r"^\d+ ", "", name).removeprefix("今日") + "每日"  # 「1 系统设计」, 「今日算法」 -> 系统设计每日, 算法每日
        decks = [d for d in names if d == prefix or d.startswith(prefix + "::")]
        if not decks:
            continue
        # AnkiConnect cannot list presets and refuses to clone onto a name in use, so a new preset's id is remembered
        cid = known.get(title) or call("cloneDeckConfigId", name=title, cloneFrom=current["id"])
        if not cid:
            raise RuntimeError(f"could not create preset {title}")
        known[title] = cid
        presets_file.write_text(json.dumps(known, ensure_ascii=False), encoding="utf-8")
        call("setDeckConfigId", decks=decks, configId=cid)
        conf = call("getDeckConfig", deck=prefix)
        # the deck holds exactly the day's budget, so Anki's own limit must never bite: a rebuild during the day deals a full set again
        conf["new"]["perDay"], conf["rev"]["perDay"] = 9999, 9999
        conf["maxTaken"] = 300  # the default 60 s cap hides how long cards really take
        conf["new"]["ints"] = [1, 2, 0]  # an Easy on first sight is re-tested in two days, not left for four or five
        conf["newGatherPriority"], conf["newSortOrder"] = 0, 0
        call("saveDeckConfig", config=conf)
    if not plan_deck:
        return
    current["maxTaken"] = 300
    current["new"]["ints"] = [1, 2, 0]
    current["new"]["perDay"] = 9999  # the budgets are enforced by what is dealt, not by Anki
    current["rev"]["perDay"] = 9999
    current["newGatherPriority"] = 0  # deck order: report, weak spots, concepts, questions
    current["newSortOrder"] = 0
    call("saveDeckConfig", config=current)


def points_report(p, cards, ex) -> str:
    """The exam points today's new cards teach, heaviest first, with how interviews use them."""
    if not ex:
        return ""
    pts, w = ex.points, ex.weight
    req = exam.required_by(pts)
    picked = set(p.picked)
    points = sorted({c.point for c in cards if c.id in picked and c.point and c.point in w and c.point not in exam_points.META}, key=lambda k: -w[k])
    if not points:
        return ""
    out = ["<p><b>今天学的考点</b></p><ul>"]
    for k in points[:8]:
        n = Counter(r[1] for r in req.get(k, []))
        how = "，".join(f"{v} 题{role}" for role, v in n.most_common(2))
        out.append(f"<li>{html.escape(pts.meta[k]['title'])}{'（' + how + '）' if how else ''}</li>")
    out.append("</ul>")
    return "".join(out)


def extra_report(ex) -> str:
    out = ["<p><b>算法</b></p><ul>"]
    for x in ex.lc_similar:
        out.append(f"<li>相似题：{html.escape(x['title'])}（{html.escape(x['why'])}）</li>")
    problems = [x for x in ex.lc_new if not x.get("learn")]
    if problems:
        learn = len(ex.lc_new) - len(problems)
        out.append(f"<li>新题 {len(problems)} 道（{' + '.join(ex.lc_focus)}）" + (f"，先读 {learn} 张学习卡" if learn else "") + "："
                   + "、".join(html.escape(x["title"]) for x in problems[:4]) + ("等" if len(problems) > 4 else "") + "</li>")
    if ex.work_new:
        out.append(f"</ul><p><b>公司实践</b></p><ul><li>新卡 {len(ex.work_new)} 张：先全景，再核心，最后深入；前置考点的卡先学。</li>")
    out.append("</ul><p><b>到期复习</b></p><ul>")
    out.append(f"<li>今天拿进来 {len(ex.reviews)} 张：" + "，".join(f"{k} {v}" for k, v in ex.by_deck.items()) + "。</li>")
    if ex.backlog:
        out.append(f"<li>还有 {ex.backlog} 张价值较低的到期卡留在原牌组排队，不用管，计划会按价值一批批拿进来。</li>")
    out.append("</ul>")
    return "".join(out)


OWNED = ("系统设计", "Under the Hood")  # new cards in these decks come only through the plan


def exclusive_presets(cfg) -> None:
    """The plan deals every new card of the decks it owns, so their own presets deal none. Originals are kept once in
    sources/local/plan/preset_backup.json; restore by copying perDay back."""
    backup_file = OUT / "preset_backup.json"
    backup = json.loads(backup_file.read_text(encoding="utf-8")) if backup_file.exists() else {}
    for deck in cfg.get("owned_decks", OWNED):
        conf = call("getDeckConfig", deck=deck)
        if conf["name"] == DECK:
            continue
        backup.setdefault(conf["name"], {"deck": deck, "new_per_day": conf["new"]["perDay"]})
        if conf["new"]["perDay"]:
            conf["new"]["perDay"] = 0
            call("saveDeckConfig", config=conf)
    backup_file.write_text(json.dumps(backup, ensure_ascii=False, indent=1), encoding="utf-8")


def drop_plan_deck() -> None:
    """Config `plan_deck: false`: the deck 今日计划 goes once its cards are home. The report card is a generated note and is
    deleted with it; a deck that still holds anything else is left alone."""
    report = call("findNotes", query=f'"tag:{REPORT_TAG}"')
    if report:
        from trellis.anki import delete_notes  # the one place that deletes notes; refuses any with reviews
        delete_notes(report, call=lambda action, url=None, **params: call(action, **params))
    names = [d for d in call("deckNames") if d == DECK or d.startswith(DECK + "::")]
    if names and not call("findCards", query=f'"deck:{DECK}"'):
        call("deleteDecks", decks=[DECK], cardsToo=True)


def drop_daily_deck(deck: str) -> None:
    """A retired daily deck goes once the cards it borrowed are home; one that still holds a card is left alone."""
    names = [d for d in call("deckNames") if d == deck or d.startswith(deck + "::")]
    if names and not call("findCards", query=f'"deck:{deck}"'):
        call("deleteDecks", decks=[deck], cardsToo=True)


def drop_old_deck():
    names = sorted((d for d in call("deckNames") if d == OLD_DECK or d.startswith(OLD_DECK + "::")), key=len, reverse=True)
    empty = [d for d in names if not call("findCards", query=f'"deck:{d}"')]
    if empty and len(empty) == len(names):
        call("deleteDecks", decks=empty, cardsToo=True)


# ---------------------------------------------------------------- main


def run(apply_to_anki: bool, deep_only: bool = False) -> None:
    """The daily plan. With `deep_only`, only the deck 系统设计高频题 is dealt again; every other deck, the report and the
    history stay as they were (after a mock adds cards to today's question, or a question is switched by hand)."""
    now = datetime.now()
    sprint_day, cfg = sprint_model.apply(config.load(), now.date())
    now_ms = int(now.timestamp() * 1000)
    inputs = system_design.build(cfg)
    tree, cards, base, edges = inputs.tree, inputs.cards, inputs.base, inputs.edges
    model = inputs.exam.model if inputs.exam else None
    leaf_of = {c.id: c.leaf for c in cards}
    call("sync")  # always: reviews done on the phone are only here after a sync
    traces, anki, logs = collection.read(inputs.card_ids, collection.in_decks([*collection.SYSTEM_DESIGN_DECKS, *company_deck.decks()]))
    for c in cards:  # once studied, the learner's own record says how hard a card is
        t, history_of = traces.get(c.id), logs.get(c.id, [])
        if t and t.reps >= 2:
            hard = sum(1 for r in history_of if r["ease"] == 2)
            personal = min(1.0, (t.lapses + sum(1 for r in history_of if r["ease"] == 1) * 0.5 + hard * 0.3) / t.reps * 2)
            personal = min(1.0, personal + (0.2 if t.ease and t.ease < 2.3 else 0.0))
            c.difficulty = 0.5 * c.difficulty + 0.5 * personal
    # new cards dealt on an earlier day and not learned stay first and count in today's budget; a rebuild on the same day starts clean
    dealt_on = OUT / "last_deal.txt"  # only a real rebuild counts; a report run must not end the carry-over
    carry = not dealt_on.exists() or dealt_on.read_text().strip() != now.strftime("%Y-%m-%d")
    carried = [i for i, c in anki.items() if carry and c["deckName"].startswith(DECK) and c["queue"] == 0] if apply_to_anki else []
    budget = max(0, int(cfg.get("daily_new", 100)) - len(carried))
    was_dealt = set(carried)
    boosts = topic_boost(tree.top, {c.topic for c in cards}, cfg.get("boost", {}))
    share = float(cfg.get("question_share", 0.2))
    spread = float(cfg.get("spread", 0.5))
    gen = exam.generality(inputs.exam, base, edges, tree.top, tree.title, int(cfg.get("representatives", 8)))
    reps = {r["id"] for r in gen["representatives"]}
    # shared knowledge takes the main budget; whole questions only get their own reserved share, from the representatives
    only_questions = {c.id for c in cards if tree.is_question(c.topic)}
    p = plan(cards, traces, base, edges, boosts, now_ms, budget - int(budget * share), exclude=only_questions | set(carried), spread=spread, points=model)
    question_cards = [c for c in cards if STAGES.get(tree.top(c.leaf)) == "3 题目与整轮"]
    # whole questions are practised on a few representatives that between them exercise most shared concepts
    question_cards = [c for c in question_cards if c.topic in reps] or question_cards
    already = {i for i in p.picked if STAGES.get(tree.top(leaf_of[i])) == "3 题目与整轮"}
    q_plan = plan(question_cards, traces, {t: base.get(t, 0) for t in {c.topic for c in question_cards}}, edges, boosts, now_ms,
                  int(budget * share), exclude=set(p.picked) | set(carried), spread=spread, points=model)
    p.picked += [i for i in q_plan.picked if i not in already][: budget - len(p.picked)]
    if cfg.get("pure_coverage") and model:  # no personal boosts: the cards that add the most exam-point coverage, whole questions in their share
        unseen = [c for c in cards if c.id not in was_dealt and not (traces.get(c.id) and traces[c.id].reps)]
        # asks for more than the budget: a capped family's surplus gives way to the next-best cards
        pool = [c for c in unseen if c.id not in only_questions]
        if cfg.get("essence"):  # one card per heavy point; the rest of the deck is reference, not a task
            pool = essence_cards(pool, p.card_mastery, model, int(cfg.get("essence_points", 400)),
                                 {k for k, m in inputs.exam.points.meta.items() if m["topic"] not in inputs.exam.points.needs and k not in exam_points.META and model.weight.get(k, 0.0) > 0})
        concept, _ = coverage_by_domain(pool, p.card_mastery, model, min(len(pool), budget - int(budget * share) + 60), lambda c: tree.top(c.topic))
        ids = {c.id for c in question_cards}
        whole, _ = coverage_order([c for c in unseen if c.id in ids], p.card_mastery, model, int(budget * share))
        keep = capped(concept, cfg.get("family_caps", {}), {c.id: c.topic for c in cards})[: budget - int(budget * share)]
        p.picked = keep + whole
    p.picked = carried + p.picked
    sprint = sprint_plan(cfg, inputs, p, traces, gen, sprint_day, now)
    seen = {i for i, t in traces.items() if t.reps}
    if sprint_day >= 1 and sprint:  # the sprint's own sequence replaces the day's picks
        ahead = [i for i in sprint_model.deal_today(sprint, seen, int(cfg["daily_new"]) + 60) if i in anki]
        p.picked = capped(ahead, cfg.get("family_caps", {}), {c.id: c.topic for c in cards})[:int(cfg["daily_new"])]
        carried = [i for i in carried if i in set(p.picked)]  # the sequence already puts what is left first; nothing is added on top
    # 系统设计高频题 (Chi, 2026-11-12): one question a day in a deck of its own; its cards leave every other part
    dd = None
    if model:
        today_n = collection.anki_today()
        due = {i for i, c in anki.items() if c["queue"] == 1 or (c["queue"] in (2, 3) and c["due"] <= today_n)}
        dd = deep_dive.pick(cards, model, p.card_mastery, tree.top, tree.title, seen, due, now.strftime("%Y-%m-%d"), tree.node)
    sprint_held = company_deck.reserved()  # a company sprint deck owns its cards: not dealt here
    if dd and sprint_held:
        dd["cards"] = [i for i in dd["cards"] if i not in sprint_held]
        dd["reviews"] = [i for i in dd["reviews"] if i not in sprint_held]
        dd["parts"] = [{**x, "cards": [i for i in x["cards"] if i not in sprint_held]} for x in dd["parts"]]
        dd["parts"] = [x for x in dd["parts"] if x["cards"]]
    dive = (set(dd["cards"]) | set(dd["reviews"]) if dd else set()) | sprint_held
    carried = [i for i in carried if i not in dive]
    # weak spots a real mock exposed come before coverage and the sprint: the plan's weights alone never reach them
    # weak_order holds topics, and single cards too: the core cards of the question a mock was about, in answer order
    pos = {k: i for i, k in enumerate(cfg.get("weak_order", []))}  # the latest mock's go first; the rest keep skeleton order
    weak = [c.id for c in sorted(cards, key=lambda c: pos.get(c.id, pos.get(c.topic, len(pos))))
            if (tree.top(c.topic) == "s00" or c.id in pos) and c.id in anki and c.id not in set(carried) and c.id not in dive
            and anki[c.id]["queue"] == 0 and not (traces.get(c.id) and traces[c.id].reps)][: int(cfg.get("weak_per_day", 20))]
    # the quick deck (碎片速刷) is planned from the same answers: its order and number, and the points missed there,
    # whose full cards come next here. It is local material, so a checkout without it skips the step.
    quick, deep = {}, []
    if model and (config.QUICK_SRC / "points.json").exists():
        try:
            quick = quick_plan.plan(call, apply_to_anki and not deep_only, model, now)
            unseen_rank = {c.id: c.rank for c in cards if c.id in anki and c.id not in set(carried) | set(weak)
                           and anki[c.id]["queue"] == 0 and not (traces.get(c.id) and traces[c.id].reps)}
            deep = quick_plan.full_cards(quick["missed"], inputs.exam.points.card, unseen_rank, quick_plan.settings()["deepen_per_day"])
        except Exception as e:  # the main plan never fails for the quick deck's sake
            print(f"quick deck plan skipped: {type(e).__name__}: {e}")
    deep = [i for i in deep if i not in dive]
    first_part = set(carried) | set(weak) | set(deep)
    rest = [i for i in p.picked if i not in first_part and i not in dive]
    p.picked = carried + weak + deep + rest[: max(0, int(cfg.get("daily_new", 100)) - len(first_part))]
    stages = defaultdict(list)
    topic_of = {c.id: c.topic for c in cards}
    if carried:
        stages[daily_extra.CARRIED] = list(carried)
    if weak:
        stages[WEAK_PART] = list(weak)
    if deep:
        stages[QUICK_PART] = list(deep)
    fresh = [i for i in p.picked if i not in first_part]
    point_of = {c.id: c.point for c in cards}
    for n, (theme, group) in enumerate(into_sessions(fresh, topic_of, tree.top, tree.title, int(cfg.get("sessions", 5)), point_of, model), 1):
        layers = prereq_layers(group, model) if model else {}
        depth = max(layers.values(), default=0)
        for i in group:  # Anki deals a deck by package position, so order inside a sitting can only be set by sub-decks
            stages[f"{n} 第 {n} 场 · {theme}" + (f"::{min(layers[i], 2) + 1} {'先学' if layers[i] == 0 else '后学'}" if depth else "")].append(i)
    dealt = Dealt()
    if inputs.exam:
        dealt.in_deck = {i for i, c in anki.items() if c["deckName"].startswith(DECK)}
        dealt.pool = {c.id for c in cards if not tree.is_question(c.topic) or c.topic in reps}  # what the plan can deal
        dealt.today = [i for _, ids in sorted(stages.items()) for i in ids][:int(cfg.get("daily_new", 35))]
    daily_activity[:] = review_log.per_day(logs, now)
    head, body, summary = render_report(inputs, p, cfg, traces, logs, stages, now)
    metrics = coverage_metrics(inputs, p, gen, cfg, dealt)
    if metrics:
        summary["ready"] = round(metrics["ready"], 4)
    hist_file = OUT / "history.jsonl"
    history = [json.loads(x) for x in hist_file.read_text().splitlines()] if hist_file.exists() else []
    history = [h for h in history if h["date"] != summary["date"]] + [summary]
    sprint_view = sprint_model.view(sprint, sprint_day, history, seen, now.date()) if sprint and sprint_day >= 0 else None
    brief["sprint"] = sprint_view
    if sprint_view and sprint_day >= 1:
        head = f"<b>第 {sprint_day}/{sprint_view['days']} 天</b> · " + head
        body = plan_sprint.report_html(sprint_view, html.escape) + body
    # beyond system design: LeetCode practice and the review queue of every deck
    if model:
        sd_value = {c.id: model.card_value(c.id) for c in cards}
    else:
        tw = {t: s.weight for t, s in p.topics.items()}
        topic_sum = defaultdict(float)
        for c in cards:
            topic_sum[c.topic] += c.weight
        sd_value = {c.id: tw.get(c.topic, 0.0) * c.weight / (topic_sum[c.topic] or 1.0) for c in cards}
    if apply_to_anki and not deep_only:  # today's LeetCode analysis: mastery, slips and similar problems read from fresh numbers
        import lc_analysis
        lc_analysis.main()
    extra = daily_extra.prepare(cfg, sd_value, carry=carry, points=model,
                                skip={anki[i]["cardId"] for i in dive if i in anki})
    if not cfg.get("lc_deck", True):  # no 今日算法 deck: its problems go home, new ones come from 算法模式识别
        extra.lc_new, extra.lc_similar, extra.lc_focus = [], [], []
    if not cfg.get("lld_deck", True):  # no 今日低层设计 deck (Chi 2026-11-22): new cards come from 3 低层设计测验, reviews stay in the LLD deck
        extra.lld_new = []
        extra.reviews = [r for r in extra.reviews if r["root"] != daily_extra.LLD_ROOT]
    if dd:
        extra.deep = [{"card": anki[i]["cardId"], "stage": f"{deep_dive.stage(dd)}::{part['label']}"}
                      for part in dd["parts"] for i in part["cards"] if i in anki]
        extra.deep += [{"card": anki[i]["cardId"], "stage": deep_dive.REVIEW} for i in dd["reviews"] if i in anki]
        body += (f"<p><b>系统设计高频题</b>：{html.escape(dd['title'])}，{len(dd['cards'])} 张卡，另有 {len(dd['reviews'])} 张之前的题到期复习；"
                 f"学完考点覆盖 {dd['coverage']:.1%}（+{dd['gain']:.1%}），之后还有 {dd['left']} 道。</p>")
    body += points_report(p, cards, inputs.exam) + extra_report(extra)
    if quick:
        body += f"<p>{html.escape(quick_plan.line(quick))}" + (f" · 其中 {len(deep)} 个考点的完整卡排进了今天" if deep else "") + "</p>"
    try:  # challenge cards wait until their leaf is learnt; a failure here must not stop the plan
        ch = challenge.gate(dry=not apply_to_anki)
        if ch["total"]:
            body += f"<p>{html.escape(challenge.line(ch))}</p>"
    except Exception as e:  # noqa: BLE001
        print(f"challenge gate skipped: {e}")
    summary["extra"] = {"lc_new": len(extra.lc_new), "lc_similar": len(extra.lc_similar), "lld_new": len(extra.lld_new), "work_new": len(extra.work_new), "reviews": len(extra.reviews),
                        "backlog": extra.backlog}
    if deep_only:  # the deep dive alone: the rest of today's plan stays as dealt
        deal_deep(extra.deep)
        preset(cfg)
        if dd:
            deep_dive.save(dd)
        call("sync")
        print(f"系统设计高频题 dealt again: {len(extra.deep)} cards")
        return
    OUT.mkdir(parents=True, exist_ok=True)
    hist_file.write_text("".join(json.dumps(h, ensure_ascii=False) + "\n" for h in history), encoding="utf-8")
    state = {"date": summary["date"], "held": p.held, "picked": p.picked,
             "topics": {t: vars(s) for t, s in p.topics.items()}}
    (OUT / "state.json").write_text(json.dumps(state, ensure_ascii=False, indent=1), encoding="utf-8")
    style = '<style>body{font-family:-apple-system,sans-serif;background:#111;color:#ddd;max-width:420px;margin:auto;padding:12px}</style>'
    (OUT / "report.html").write_text(f"<meta charset='utf-8'>{style}<p>{head}</p><hr>{body}", encoding="utf-8")
    (OUT / "index.html").write_text(dashboard(inputs, p, cfg, history, gen, dealt), encoding="utf-8")
    print(f"held {p.held * 100:.1f}% · seen {summary['seen']}/{len(cards)} · picked {len(p.picked)} "
          f"({', '.join(f'{k} {len(v)}' for k, v in sorted(stages.items()))}) · topics {len(p.topics)} · edges {len(edges)}")
    if dd:
        print(f"系统设计高频题: {dd['title']} · {len(dd['cards'])} cards + {len(dd['reviews'])} reviews · coverage {dd['coverage']:.1%} (+{dd['gain']:.1%})")
    print(f"LeetCode {len(extra.lc_new)} new + {len(extra.lc_similar)} similar · LLD {len(extra.lld_new)} new · reviews {len(extra.reviews)} taken, "
          f"{extra.backlog} waiting · {extra.by_deck}")
    if apply_to_anki:
        plan_deck = cfg.get("plan_deck", True)
        if not plan_deck:  # no 今日计划 deck: its cards go home, and nothing of this module's is dealt into it
            p.picked, stages = [], {}
            in_plan = {r for r, d in daily_extra.SUBJECT_DECK.items() if d == DECK or d.startswith(DECK + "::")}
            extra.work_new = []
            extra.reviews = [r for r in extra.reviews if r["root"] not in in_plan]
        release(p, anki)
        deal(stages, anki)
        daily_extra.release(daily_extra.keep_ids(extra))
        daily_extra.deal(extra)
        exclusive_presets(cfg)
        if plan_deck:
            report_card(head, body)
        preset(cfg)
        drop_old_deck()
        dealt_on.write_text(now.strftime("%Y-%m-%d"))
        if dd:
            deep_dive.save(dd)
        subprocess.run([sys.executable, str(ROOT / "scripts/study_map.py")], cwd=ROOT, check=False)  # the map site follows the plan
        call("sync")
        print("Anki: daily decks rebuilt" + ("" if cfg.get("plan_deck", True) else " (no 今日计划 deck)"))


def deal_deep(items: list[dict]) -> None:
    """Deal the deck 系统设计高频题 alone. What sits in it and is not wanted today goes home; today's cards come in, each
    remembering its home deck (the skeleton's deck for a card borrowed by another daily deck)."""
    deck = daily_extra.DEEP_DECK
    home = daily_extra.homes()
    want = {x["card"] for x in items}
    back = defaultdict(list)
    for cid in call("findCards", query=f'"deck:{deck}"'):
        if cid not in want and str(cid) in home:
            back[home.pop(str(cid))].append(cid)
    for d, ids in back.items():
        call("changeDeck", cards=ids, deck=d)
    info = {c["cardId"]: c for c in call("cardsInfo", cards=sorted(want))} if want else {}
    tags = {n["noteId"]: n["tags"] for n in call("notesInfo", notes=sorted({c["note"] for c in info.values()}))} if info else {}
    built = built_decks()
    for cid, c in info.items():
        if c["deckName"].startswith(deck):
            continue
        if daily_extra.in_daily(c["deckName"]):
            ident = next(t[4:] for t in tags[c["note"]] if t.startswith("id::"))
            home[str(cid)] = built[ident]
        else:
            home[str(cid)] = c["deckName"]
    for st in dict.fromkeys(x["stage"] for x in items):
        call("changeDeck", cards=[x["card"] for x in items if x["stage"] == st], deck=f"{deck}::{st}")
    daily_extra.HOMES.write_text(json.dumps(home, ensure_ascii=False, indent=0), encoding="utf-8")


def sprint_plan(cfg, inputs, p, traces, gen, sprint_day, now) -> dict | None:
    """The sprint's curriculum: rebuilt before the first day, frozen once it has started."""
    if sprint_day < 0 or not inputs.exam:
        return None
    saved = plan_sprint.load()
    if sprint_day >= 1 and saved and saved["start"] == cfg["sprint"]["start"]:
        return saved
    unseen = {c.id for c in inputs.cards if not (traces.get(c.id) and traces[c.id].reps)}
    tree, ex = inputs.tree, inputs.exam
    built = sprint_model.build(cfg, inputs.cards, p.card_mastery, unseen, ex.model, ex.points, gen["representatives"], ex.q_freq, tree.title,
                               tree.is_question, exam.NOT_A_QUESTION, now.isoformat(timespec="minutes"), domain_of=lambda c: tree.top(c.topic))
    plan_sprint.save(built)
    return built


def serve(host: str, minutes: int) -> None:
    import functools
    import http.server
    import threading
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT))
    srv = http.server.ThreadingHTTPServer((host, 8798), handler)
    threading.Timer(minutes * 60, srv.shutdown).start()
    print(f"http://{host}:8798/index.html for {minutes} minutes")
    srv.serve_forever()


def main() -> int:
    cmd = sys.argv[1] if len(sys.argv) > 1 else "report"
    if cmd == "serve":
        args = sys.argv[2:]
        host = args[args.index("--host") + 1]
        minutes = int(args[args.index("--minutes") + 1]) if "--minutes" in args else 30
        serve(host, minutes)
        return 0
    if cmd not in ("daily", "deep"):
        run(apply_to_anki=False)
        return 0
    # one rebuild at a time: a late scheduled run and a run by hand would otherwise move the same cards between decks together
    with open(OUT / "daily.lock", "w") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("another daily run holds the lock; nothing done")
            return 1
        run(apply_to_anki=True, deep_only=cmd == "deep")
        # last word on new-card limits: the day's budget (config `caps`), after every planner has set its own preset
        try:
            import daily_cap
            daily_cap.apply_caps(apply=True)
            import daily_quiz  # 算法模式识别: the learning cards behind today's problems, counted against the limit just set
            daily_quiz.deal_learn()
            daily_quiz.refresh_full()  # their backs follow the tree cards (a new daily problem gets its card)
        except Exception as exc:  # a failed cap must not fail the plan that was just built
            print(f"daily_cap: {exc}")
        if cmd != "deep":  # the morning run only: `deep` re-deals one deck and its last line is read by mock_fix.py
            try:
                import card_tests  # 低层设计测验 and AI 测验: the backs follow their source cards when those are edited
                for kind in card_tests.SETS:
                    card_tests.refresh_full(kind)
            except Exception as exc:
                print(f"card_tests: {exc}")
            try:
                import atlas_daily  # the public Atlas: today's Snapshot, committed by path (ADR 0014)
                print(atlas_daily.continuity())  # reviewed cards must never vanish (ADR 0016)
                print(atlas_daily.publish_projection())
                print(atlas_daily.publish())
            except Exception as exc:
                print(f"atlas: {exc}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
