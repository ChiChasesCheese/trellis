"""Add the nodes the Mercor / agent-interview prep needs to the existing skeletons (text insertions, layout kept).

    uv run python research/companies/mercor/tools/add_nodes.py [--apply]

The nodes are read from the "Proposed new nodes" YAML blocks of the checked unit files
(research/companies/mercor/cards/*.md and, for the private skeleton, sources/local/plan/mercor/cards/*.md).
Idempotent: a node whose id is already in the skeleton is skipped.
"""
import json
import re
import sys
import textwrap
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[4]
APPLY = "--apply" in sys.argv
PUB = ROOT / "research/companies/mercor/cards"
PRIV = ROOT / "sources/local/plan/mercor/cards"


def blocks(path: Path) -> list:
    """Every fenced yaml block of the unit file's proposed-nodes section, parsed."""
    text = path.read_text(encoding="utf-8")
    m = re.search(r"^## [^\n]*([Pp]roposed new nodes|New nodes)[^\n]*\n(.*?)(?=^## )", text, re.S | re.M)
    out = []
    for raw in re.findall(r"```yaml\n(.*?)```", m.group(2), re.S):
        out.append(yaml.safe_load(textwrap.dedent(raw)))
    return out


def scalar(v) -> str:
    v = str(v)
    if re.search(r": | #|^[\"'\[{&*!|>%@`-]", v):
        return json.dumps(v, ensure_ascii=False)
    return v


def render(node: dict, indent: int, delta: int) -> list[str]:
    pad = " " * indent
    lines = [f"{pad}- id: {node['id']}"]
    for key in ("order", "core", "title", "summary"):
        if key in node:
            val = node[key]
            lines.append(f"{pad}  {key}: {str(val).lower() if isinstance(val, bool) else scalar(val)}")
    if node.get("requires"):
        lines.append(f"{pad}  requires: [{', '.join(node['requires'])}]")
    if node.get("children"):
        lines.append(f"{pad}  children:")
        for child in node["children"]:
            lines += render(child, indent + delta, delta)
    return lines


def ids(node: dict) -> list[str]:
    return [node["id"]] + [i for c in node.get("children") or [] for i in ids(c)]


def insert(skel: str, anchor: str | None, nodes: list[dict], delta: int = 2, as_child: bool = False) -> None:
    """Put `nodes` after the block of `anchor` as its siblings (or as its last children); anchor None = end of file."""
    path = ROOT / "skeleton" / f"{skel}.yaml"
    lines = path.read_text(encoding="utf-8").split("\n")
    have = set(re.findall(r"^\s*- id: (\S+)\s*$", "\n".join(lines), re.M))
    nodes = [n for n in nodes if n["id"] not in have]
    if not nodes:
        print(f"{skel}: nothing to add at {anchor}")
        return
    if anchor is None:
        at, indent = len(lines), 0
        while at and not lines[at - 1].strip():
            at -= 1
    else:
        start = next(i for i, l in enumerate(lines) if re.fullmatch(rf"\s*- id: {re.escape(anchor)}\s*", l))
        base = len(lines[start]) - len(lines[start].lstrip())
        at = start + 1
        while at < len(lines) and (not lines[at].strip() or len(lines[at]) - len(lines[at].lstrip()) > base):
            at += 1
        while not lines[at - 1].strip():
            at -= 1
        indent = base
        if as_child:
            block = lines[start:at]
            if not any(l.strip() == "children:" for l in block if len(l) - len(l.lstrip()) == base + 2):
                lines.insert(at, " " * (base + 2) + "children:")
                at += 1
            indent = base + delta
    new = [l for n in nodes for l in render(n, indent, delta)]
    print(f"{skel}: +{sum(len(ids(n)) for n in nodes)} node(s) after {anchor}: {', '.join(n['id'] for n in nodes)}")
    if APPLY:
        lines[at:at] = new
        path.write_text("\n".join(lines), encoding="utf-8")


def flat(block) -> list[dict]:
    return block if isinstance(block, list) else [block]


def main() -> None:
    sched, backend, fleet, know, ops = (blocks(PUB / f"x-{u}.md") for u in ("sched", "backend", "fleet-tasks", "know", "ops"))
    # system-design (reaches Anki through sysdesign: run research/sysdesign/gen.py afterwards)
    insert("system-design", "more.fu-job-scheduler", flat(sched[0]))
    insert("system-design", "more.online-migration-ladder", flat(backend[0]))
    # low-level-design
    lld = flat(sched[1])
    insert("low-level-design", "problems.components.task-scheduler", [n for n in lld if n["id"].startswith("problems.components.")], delta=4)
    drills = next(n for n in lld if n["id"] == "problems.backend-drills")
    drills["children"] += flat(know[4])
    insert("low-level-design", "problems.components", [drills], delta=4)
    # ml-system-design
    insert("ml-system-design", "classic.feed-and-people", flat(know[0]))
    insert("ml-system-design", "agents.background-coding", flat(fleet[0]) + flat(know[1]))
    # ai-eng
    insert("ai-eng", "t05.eval-investigation-agent", flat(fleet[1]))
    insert("ai-eng", "t11.orchestration-pipelines-queue-workflow-engine-as", flat(know[3]))
    insert("ai-eng", "t06.structured-outputs-constrained-decoding-guardrai", flat(blocks(PRIV / "hm-ai.md")[1]))
    # code-core, k8s, cdn-content, sr-craft
    insert("code-core", "algorithms", flat(know[2]), delta=4, as_child=True)
    insert("k8s", "p8.t02.multi-tenancy-multi-cluster-blast-radius", flat(ops[0]))
    insert("cdn-content", "delivery.aws", flat(ops[1]))
    insert("sr-craft", "t05.alert-quality", flat(ops[2]))
    # industries: one new branch
    insert("industries", None, flat(blocks(PUB / "industry.md")[0]))
    # private-job-search (gitignored)
    hm = flat(blocks(PRIV / "hm-open.md")[0])[0]
    hm["title"] = "招聘经理轮（Hiring-manager round）"
    hm["summary"] = "20 分钟初聊、自我介绍、动机、项目深挖、事故、行为题：每类问题的答法与我自己的故事。"
    for child in hm["children"]:
        if child["id"] == "hm.why-company":
            child["title"] = "为什么是这家、这个组（Why this company, why this team）"
            child["summary"] = "30 秒说清对方做什么、40 秒动机、一个诚实的保留意见；每家公司的版本在岗位对照里。"
    for n in flat(blocks(PRIV / "hm-deep.md")[0]):
        if n["id"] != "hm":
            hm["children"].append({k: n[k] for k in ("id", "title", "summary") if k in n})
    insert("private-job-search", None, [hm, flat(blocks(PRIV / "hm-ai.md")[0])[0]])
    hr = flat(blocks(PRIV / "hr-match.md")[0])
    insert("private-job-search", "screen.close", [n for n in hr if n["id"].startswith("screen.")])
    insert("private-job-search", "match.c3-code", [n for n in hr if n["id"].startswith("match.")])


main()
