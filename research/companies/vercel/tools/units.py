"""Split the verified gaps into card-writing units, one agent each, no two units sharing a card folder.

    uv run python research/companies/vercel/tools/units.py      # writes research/companies/vercel/cards/<unit>.md

A point that states a fact about Vercel's own products goes to the vercel unit that owns that topic (data7.VERCEL_TOPICS),
whatever its leaf's home; every other point goes to the unit that owns its leaf's home.
"""
import re
import sys
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from leaves import LEAVES  # noqa: E402

OUT = HERE.parent / "cards"
VERCEL = re.compile(r"\bVercel\b|Workflow (DevKit|SDK)|\beve\b|AI SDK|AI Gateway|Fluid|ToolLoopAgent|WorkflowAgent|"
                    r"Agent Runs tab|x-vercel|use workflow|use step|Run SDK|skills\.sh|Agent Plugins")

# unit -> (title, home prefixes it owns)
UNITS = {
    "vercel-platform": ("vercel: company and platform", ["vercel:company", "vercel:platform"]),
    "vercel-agent": ("vercel: building blocks, the Vercel Agent, the role", ["vercel:stack", "vercel:agent", "vercel:role"]),
    "ai-eng-agent": ("ai-eng t04 agent engineering (not the sandbox), t11", ["ai-eng:t04", "ai-eng:t11"]),
    "ai-eng-sandbox": ("ai-eng t04 sandbox children", ["ai-eng:t04.agent-sandbox-execution-environment"]),
    "ai-eng-rest": ("ai-eng t01, t03, t05, t06, t07, t08, t12", ["ai-eng:t01", "ai-eng:t03", "ai-eng:t05", "ai-eng:t06",
                                                              "ai-eng:t07", "ai-eng:t08", "ai-eng:t12"]),
    "design": ("ml-system-design agent design problems and eval platform", ["ml-system-design:"]),
    "ops": ("incident method, builds, web runtime, code review practice: sr-craft, test-release, cdn-content, ai-dev, "
            "system-design", ["sr-craft:", "test-release:", "cdn-content:", "ai-dev:", "system-design:"]),
    "coding": ("Python practical coding: python, code-core, low-level-design", ["python:", "code-core:", "low-level-design:"]),
    "narrative": ("behavioural and round formats (private narrative domain)", ["narrative:"]),
}


def unit_of(home: str) -> str:
    best, n = None, -1
    for u, (_, prefixes) in UNITS.items():
        for p in prefixes:
            if home.startswith(p) and len(p) > n:
                best, n = u, len(p)
    if best is None:
        raise SystemExit(f"no unit owns {home}")
    return best


def vercel_unit(point: str) -> str:
    if re.search(r"Gateway|Fluid|Functions?\b|deploy|build|env|domain|DNS|log|metric|trace|alert|monitor|Observability|"
                 r"retention|ISR|CDN|cache", point, re.I) and not re.search(r"Workflow|Sandbox|AI SDK|eve\b|Code Review|"
                                                                            r"Agent\b", point):
        return "vercel-platform"
    return "vercel-agent"


work = defaultdict(list)          # unit -> [(leaf, [points], home)]
for l in LEAVES:
    if l.status == "covered":
        continue
    gaps = getattr(l, "gaps", None) or [("absent", p) for p in l.pts]
    mine, theirs = [], defaultdict(list)
    for verdict, point in gaps:
        if VERCEL.search(point) and not l.home.startswith("vercel:"):
            theirs[vercel_unit(point)].append((verdict, point))
        else:
            mine.append((verdict, point))
    if mine:
        work[unit_of(l.home)].append((l, mine, l.home))
    for u, pts in theirs.items():
        work[u].append((l, pts, "a vercel node of your unit (pick by topic)"))

OUT.mkdir(exist_ok=True)
for u, (title, prefixes) in UNITS.items():
    items = work.get(u, [])
    lines = [f"# Unit `{u}`: {title}", "",
             f"Nodes you own: every node whose id starts with {', '.join(f'`{p}`' for p in prefixes)}"
             + (" (and only those)." if u != "ai-eng-agent" else
                " except the children of `t04.agent-sandbox-execution-environment` (another unit owns those)."),
             f"Leaves to fill: {len(items)}. Points to teach: {sum(len(p) for _, p, _ in items)}.", ""]
    for l, pts, home in sorted(items, key=lambda x: (-x[0].w, x[0].id)):
        lines += [f"## {l.id} · W{l.w} · {l.status} · home `{home}`", "", f"**Interviewer question:** {l.q}", "",
                  "**A strong answer contains (all points):**"] + [f"- {p}" for p in l.pts] + ["",
                  "**Points no card teaches yet (write these):**"] + [f"- *{v}*: {p}" for v, p in pts] + [""]
        if l.cards:
            lines += ["**Existing cards to read first (do not duplicate):** " + " ".join(f"`{c}`" for c in l.cards), ""]
        if getattr(l, "problems", None):
            lines += ["**Known problems in cited cards (report, do not fix):** "
                      + "; ".join(f"`{x['card']}`: {x['problem']}" for x in l.problems), ""]
        lines += [f"**Requires:** {', '.join(l.req) or 'nothing'} · **Evidence:** {l.ev}", ""]
    (OUT / f"{u}.md").write_text("\n".join(lines) + "\n")
    print(f"{u:16} leaves {len(items):3}  points {sum(len(p) for _, p, _ in items):3}")
