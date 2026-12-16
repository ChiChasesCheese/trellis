"""Build the public agent-engineer role track and the private Vercel overlay from the verified skill map.

    uv run python research/companies/vercel/tools/make_track.py
      -> tracks/agent-engineer.yaml                     (public: general knowledge only)
      -> sources/local/plan/vercel/overlay.yaml         (private: Vercel's own nodes and the narrative cards)

Sections follow the order Chi studies in (CHECKPOINT: practical coding, system design, product sense first after the
Vercel basics). Inside a section, leaves go heaviest first. A leaf still being filled contributes its home node (new
cards plus the old ones there); a covered leaf contributes the cards that cover it. Private domains (narrative, career)
never enter the public track.
"""
import re
import sys
from collections import OrderedDict
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(HERE))
from leaves import LEAVES  # noqa: E402

PRIVATE = ("narrative:", "career:")

# section title -> skill-map areas, in study order
SECTIONS = OrderedDict([
    ("大模型调用的基础", ["F"]),
    ("Agent 循环、工具与上下文", ["T", "C", "M"]),
    ("Python 现场编码", ["P", "TS"]),
    ("持久执行与工作流", ["D"]),
    ("沙箱与隔离", ["S"]),
    ("生产事故排查", ["I"]),
    ("构建、部署与 Web 运行时", ["B", "N"]),
    ("代码审查 Agent", ["K"]),
    ("评测、护栏、检索与可观测性", ["E", "G", "R", "O"]),
    ("AI 交互界面与产品感", ["U", "Q"]),
    ("Agent 系统设计题", ["Y"]),
])


_SK = {}


def node_title(card_id):
    """The skeleton title of the node a card sits on (the card's own folder says which domain)."""
    hits = list((ROOT / "vault").rglob(f"{card_id}.md"))
    if not hits:
        return None
    m = re.search(r"^node: (\S+)", hits[0].read_text(encoding="utf-8"), re.M)
    if not m:
        return None
    for f in (ROOT / "skeleton").glob("*.yaml"):
        if f not in _SK:
            _SK[f] = yaml.safe_load(f.read_text(encoding="utf-8"))
        d = _SK[f]
        if not isinstance(d, dict) or not d.get("vault") or d["vault"] not in hits[0].as_posix():
            continue
        stack = list(d.get("nodes") or [])
        while stack:
            n = stack.pop()
            if n["id"] == m.group(1):
                return n.get("title")
            stack += n.get("children") or []
    return None


def part_for(leaf):
    if leaf.status != "covered" and leaf.home and leaf.home != "—":
        return {"node": leaf.home}
    cards = [c.split(":", 1)[1] for c in leaf.cards if not c.startswith(PRIVATE)]
    if not cards:
        return None
    label = node_title(cards[0]) or leaf.id
    return {"label": label, "cards": cards}


def build():
    public, private_nodes, private_cards = [], [], []
    for title, areas in SECTIONS.items():
        parts, seen = [], set()
        for leaf in sorted((l for l in LEAVES if l.area in areas), key=lambda l: (-l.w, l.id)):
            home = leaf.home or ""
            if home.startswith("vercel:"):          # Vercel's own knowledge goes to the overlay
                private_nodes.append((title, home))
                continue
            if home.startswith(PRIVATE):
                private_nodes.append((title, home))
                continue
            p = part_for(leaf)
            if not p:
                continue
            key = p.get("node") or tuple(p["cards"])
            if key in seen:
                continue
            seen.add(key)
            parts.append(p)
        if parts:
            public.append({"title": title, "parts": parts})
    return public, private_nodes


def main():
    public, private_nodes = build()
    track = {
        "track": "agent-engineer",
        "title": "Agent 工程师：生产里替用户干活的 agent",
        "fits": ["agent engineer", "AI agent platform engineer", "applied AI engineer (agents)"],
        "sections": public,
    }
    header = ("# Role track: agent engineer (agents that act in production: investigate incidents, review code, run code in\n"
              "# sandboxes, wait for approvals, run for hours). Built from the verified skill map of the Vercel Agent prep\n"
              "# (research/companies/vercel/SKILL_MAP.md, 143 points weighted by how likely and how central) by\n"
              "# research/companies/vercel/tools/make_track.py; general knowledge only. Reuse it for any agent role with an\n"
              "# overlay (scripts/track_plan.py).\n")
    (ROOT / "tracks" / "agent-engineer.yaml").write_text(
        header + yaml.safe_dump(track, allow_unicode=True, sort_keys=False, width=120), encoding="utf-8")

    extend = OrderedDict()
    for title, home in private_nodes:
        extend.setdefault(title, [])
        if {"node": home} not in extend[title]:
            extend[title].append({"node": home})
    vercel = lambda *ids: [{"node": f"vercel:{i}"} for i in ids]  # noqa: E731
    overlay = {
        "deck": "0 Vercel",
        "track": "tracks/agent-engineer.yaml",
        "before": [
            # first: 0 — the core part came after the deck was dealt; numbered 00, it leaves every sub-deck name as it was
            {"title": "Vercel：公司、产品与岗位", "first": 0, "parts": vercel(
                "core", "role.jd", "company.business", "company.positioning", "agent.product", "agent.access",
                "agent.code-review", "agent.investigations", "agent.lessons", "role.loop", "role.questions",
                "company.competitors", "company.news")},
            {"title": "Vercel：构建 agent 的积木", "parts": vercel(
                "stack.ai-sdk", "stack.workflow", "stack.sandbox", "stack.eve-skills", "stack.reading-typescript")},
            {"title": "Vercel：平台", "parts": vercel(
                "platform.deployments", "platform.functions", "platform.observability", "platform.ai-gateway")},
        ],
        "after": [
            {"title": "行为面与现场限时开发", "parts": [{"node": "narrative:bank.why-here"},
                                                           {"node": "narrative:round.formats"}]},
        ],
    }
    # Vercel nodes already placed in `before` need no extend entry; keep only private-domain homes there
    used = {p["node"] for s in overlay["before"] + overlay["after"] for p in s["parts"]}
    overlay["extend"] = {t: [p for p in ps if p["node"] not in used] for t, ps in extend.items()}
    overlay["extend"] = {t: ps for t, ps in overlay["extend"].items() if ps}
    out = ROOT / "sources/local/plan/vercel"
    out.mkdir(parents=True, exist_ok=True)
    (out / "overlay.yaml").write_text(
        "# Vercel overlay on the agent-engineer track (private: names private-domain nodes). Built by\n"
        "# research/companies/vercel/tools/make_track.py.\n"
        + yaml.safe_dump(overlay, allow_unicode=True, sort_keys=False, width=120), encoding="utf-8")
    n_parts = sum(len(s["parts"]) for s in public)
    print(f"track: {len(public)} sections, {n_parts} parts; overlay: before {len(overlay['before'])}, "
          f"extend {sum(len(v) for v in overlay['extend'].values())}, after {len(overlay['after'])}")


if __name__ == "__main__":
    main()
