"""Gate for ai-interview cards, one chapter at a time.

    uv run python research/domains/ai-interview/check_cards.py t13          # report for chapter t13
    uv run python research/domains/ai-interview/check_cards.py t13 --todo   # questions still without a card, by leaf

Checks: every question of the chapter's leaves (qmap.json, dups folded into their original) is tagged `aiei::<q>` on
exactly one card; every leaf has a card; cards sit under their chapter folder and name a leaf of that chapter; no
pointers on the face of a card (source folds, book/question/chapter references, paths, git); steps 1..n per leaf;
diagram share of the chapter.
"""
from __future__ import annotations

import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[3]
D = ROOT / "research/domains/ai-interview"
CARDS = ROOT / "vault/domains/ai-interview/cards"
POINTERS = [
    (re.compile(r"<summary>出处"), "source fold"),
    (re.compile(r"书里|书中|本书|这本书|原书|作者"), "talks about the book"),
    (re.compile(r"\bQ\d+(\.\d+)?\b|第\s*\d+\s*章|ch\d+|§"), "question / chapter reference"),
    (re.compile(r"aiei"), "source id in the body"),
    (re.compile(r"\b[\w./-]+\.(md|py|json|yaml|html)\b|sources/|vault/|research/"), "file path"),
    (re.compile(r"\bgit\b|commit|仓库"), "git"),
    (re.compile(r"(见|参见|参考)(上一?张|下一?张|卡片|另一张|.{0,6}卡)"), "points at another card"),
    (re.compile(r"本卡|这张卡|本题|这道题"), "meta talk"),
]


def leaves() -> dict[str, list[tuple[str, str]]]:
    s = yaml.safe_load((ROOT / "skeleton/ai-interview.yaml").read_text())
    return {t["id"]: [(l["id"], l["title"]) for l in t.get("children", [])] for t in s["nodes"]}


def load_cards(ch: str) -> list[dict]:
    out = []
    for f in sorted((CARDS / ch).glob("*.md")) if (CARDS / ch).exists() else []:
        text = f.read_text()
        fm = yaml.safe_load(text.split("---", 2)[1])
        body = text.split("---", 2)[2]
        out.append({"file": f, "fm": fm, "body": body})
    return out


def main() -> int:
    ch = sys.argv[1]
    todo = "--todo" in sys.argv
    tree = leaves()
    if ch not in tree:
        print(f"unknown chapter {ch}; one of {', '.join(tree)}")
        return 2
    title_to_id = {t: i for c in tree.values() for i, t in c}
    mine = {i for i, _ in tree[ch]}
    qmap = json.loads((D / "qmap.json").read_text())
    want: dict[str, list[dict]] = defaultdict(list)  # leaf id -> original questions
    folded: dict[str, list[str]] = defaultdict(list)  # original q -> dup qs
    for q in qmap:
        if q["dup_of"]:
            folded[q["dup_of"]].append(q["q"])
            continue
        lid = title_to_id[q["leaf"]]
        if lid in mine:
            want[lid].append(q)
    cards = load_cards(ch)
    errors: list[str] = []
    tagged: dict[str, list[str]] = defaultdict(list)
    by_leaf: dict[str, list[dict]] = defaultdict(list)
    diagrams = 0
    for c in cards:
        fm, name = c["fm"], c["file"].name
        if fm.get("id") + ".md" != name:
            errors.append(f"{name}: id {fm.get('id')} does not match the file name")
        if fm.get("node") not in mine:
            errors.append(f"{name}: node {fm.get('node')} is not a leaf of {ch}")
        by_leaf[fm.get("node")].append(c)
        for t in fm.get("tags") or []:
            if str(t).startswith("aiei::"):
                tagged[str(t)[6:]].append(name)
        for rx, why in POINTERS:
            m = rx.search(c["body"])
            if m:
                errors.append(f"{name}: {why}: {m.group(0)!r}")
        if "```mermaid" in c["body"] or "<svg" in c["body"]:
            diagrams += 1
    seen: dict[str, list[str]] = defaultdict(list)
    for f in CARDS.glob("*/*.md"):
        m = re.search(r"^id: (\S+)$", f.read_text(), re.M)
        if m:
            seen[m.group(1)].append(f"{f.parent.name}/{f.name}")
    for c in cards:
        where = seen.get(c["fm"].get("id"), [])
        if len(where) > 1:
            errors.append(f"{c['file'].name}: id used by {len(where)} cards: {where}")
    for lid, qs in want.items():
        for q in qs:
            names = tagged.get(q["q"], [])
            if len(names) != 1:
                errors.append(f"{q['q']} ({lid}): on {len(names)} cards {names}")
            for d in folded.get(q["q"], []):
                if names and tagged.get(d) != names:
                    errors.append(f"dup {d} must be tagged on the card of {q['q']} ({names})")
    for lid in mine:
        if not by_leaf.get(lid):
            errors.append(f"leaf {lid} has no card")
        steps = sorted(c["fm"].get("step", 0) for c in by_leaf.get(lid, []))
        if steps and steps != list(range(1, len(steps) + 1)):
            errors.append(f"leaf {lid}: steps {steps} are not 1..{len(steps)}")
    if todo:
        for lid, title in tree[ch]:
            miss = [q for q in want.get(lid, []) if not tagged.get(q["q"])]
            if miss or not by_leaf.get(lid):
                print(f"{lid}  {title}")
                for q in miss:
                    extra = f" (+dups {', '.join(folded[q['q']])})" if folded.get(q["q"]) else ""
                    print(f"    {q['q']} L{q['level']} {q['kind']}{extra}: {q['question'][:110]}")
        return 0
    n = len(cards)
    print(f"{ch}: {n} cards, {sum(len(v) for v in want.values())} questions, diagrams {diagrams}/{n}"
          f" ({(100 * diagrams // n) if n else 0}%)")
    for e in errors:
        print("  " + e)
    print("ok" if not errors else f"{len(errors)} problem(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
