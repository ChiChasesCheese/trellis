"""One company's coding round as a branch of a sprint deck: which cards it holds, what folds into them, which badges they get.

A problem brings its pattern card (the learning card of its leaf) into the branch and is folded out on that card's back. A problem whose
leaf has no pattern card, and a question LeetCode does not have, stay cards of their own. Reported questions and guesses stay apart.
"""
from __future__ import annotations

import re
from dataclasses import dataclass

from .backs import lc_number

PARTS = {"patterns": "1 模式卡", "single": "2 单独的题"}
KINDS = {"asked": "真题", "guess": "推测"}


@dataclass(frozen=True)
class Problem:
    lc: int
    slug: str | None              # None: we have no body for it
    kind: str                     # a key of KINDS
    note: str                     # where and when it was reported
    in_tree: bool                 # it has a card of its own in the knowledge tree
    leaf: str | None              # the learning card its leaf would have
    pattern: str | None           # the same, when that card exists
    recog: str | None = None      # its recognition question, and that question's Anki note
    recog_note: int | None = None


@dataclass(frozen=True)
class Known:
    """What the vault and the question bank say about LeetCode problems."""
    slugs: dict[int, str]                             # number -> slug of the problems with a body
    in_tree: set[str]                                 # slugs with a card in Anki
    leaf: dict[str, str]                              # slug -> the learning card's id of its leaf
    learning: set[str]                                # the learning cards that exist
    questions: dict[int, tuple[str, int | None]]      # number -> recognition question id, its Anki note


def known_of(slugs: dict[int, str], in_tree: set[str], lists: list[list], learning: set[str], questions: list[dict]) -> Known:
    """Put what the vault says together. `lists`: the knowledge tree's lists of leaves, each leaf with its learning card (`.card`) and
    its problems' slugs (`.problems`); the first leaf to name a slug is its leaf. `questions`: the recognition bank's records, the first of
    a number is its question."""
    leaf: dict[str, str] = {}
    for leaves in lists:
        for x in leaves:
            for slug in x.problems:
                leaf.setdefault(slug, x.card)
    asked: dict[int, tuple[str, int | None]] = {}
    for q in questions:
        asked.setdefault(int(lc_number(q.get("title", "")) or 0), (q["id"], int(q["note"]) if q.get("note") else None))
    return Known(slugs, in_tree, leaf, learning, asked)


def problems(spec: dict, known: Known) -> list[Problem]:
    """The spec's problems, reported ones first, in its order."""
    out: dict[int, Problem] = {}
    for kind in KINDS:
        for item in spec.get(kind, []):
            n = item["lc"]
            if n in out:
                raise ValueError(f"LC {n} is listed twice")
            slug = known.slugs.get(n)
            leaf = known.leaf.get(slug)
            out[n] = Problem(n, slug, kind, item.get("note", ""), slug in known.in_tree, leaf, leaf if leaf in known.learning else None,
                             *known.questions.get(n, (None, None)))
    return list(out.values())


def gaps(p: Problem) -> list[str]:
    """What is still to be written for a problem."""
    return [text for text, bad in (("no body", not p.slug),
                                   (f"no pattern card (leaf {p.leaf}): stays a card of its own", not p.pattern)) if bad]


def plan_of(spec: dict, probs: list[Problem]) -> list[dict]:
    """The branch as parts of a sprint deck's plan."""
    own = spec.get("own", {})
    single = [p.recog or f"lct-{p.slug}" for p in probs if not p.pattern and (p.recog or p.in_tree)]
    ids = {"patterns": list(dict.fromkeys([*own.get("patterns", []), *(p.pattern for p in probs if p.pattern)])),
           "single": single + own.get("asked", []) + own.get("guess", [])}
    return [{"label": f"{spec['label']}::{name}", "ids": ids[k]} for k, name in PARTS.items() if ids[k]]


def listed(card: str) -> set[int]:
    """The LeetCode numbers on a card's own 对应题目 line: they fold out already."""
    line = re.search(r"^\*\*对应题目。\*\*(.*)$", card, re.M)
    return {int(n) for n in re.findall(r"LC\s*(\d+)", line.group(1))} if line else set()


def folded(spec: dict, probs: list[Problem], shown: dict[str, set[int]]) -> dict[str, list]:
    """Pattern card -> the groups [title, numbers] of the branch's problems it does not show yet (`shown`: card -> numbers it does)."""
    out: dict[str, list] = {}
    for kind, name in KINDS.items():
        by: dict[str, list[int]] = {}
        for p in probs:
            if p.kind == kind and p.pattern and p.lc not in shown.get(p.pattern, set()):
                by.setdefault(p.pattern, []).append(p.lc)
        for card, numbers in by.items():
            out.setdefault(card, []).append([f"{spec['mark']} {name}", numbers])
    return out


def badges(spec: dict, probs: list[Problem]) -> dict[str, set[str]]:
    """Anki search -> the badge tags of the notes it finds. A pattern card's badge names its problems; a problem's own cards carry the
    report's note; the pattern cards of the `first` reported problems are marked 先做."""
    tags: dict[str, set[str]] = {}
    numbers: dict[tuple[str, str], list[str]] = {}

    def mark(query: str, tag: str) -> None:
        tags.setdefault(query, set()).add(f"标记::{spec['mark']}_{tag}")

    for p in probs:
        name = KINDS[p.kind]
        own = f"{name}（{p.note.replace(' ', '_')}）" if p.note else name
        if p.in_tree:
            mark(_by_id(f"lct-{p.slug}"), own)
        if p.recog_note:
            mark(f"nid:{p.recog_note}", own)
        if p.pattern:
            numbers.setdefault((p.pattern, name), []).append(f"LC_{p.lc}")
    for (card, name), lcs in numbers.items():
        mark(_by_id(card), f"{name}：{'、'.join(lcs)}")
    for p in [p for p in probs if p.kind == "asked"][:spec.get("first", 0)]:
        if p.pattern:
            mark(_by_id(p.pattern), "先做")
    for kind, name in KINDS.items():
        for card in spec.get("own", {}).get(kind, []):
            mark(_by_id(card), name)
    return tags


def _by_id(card: str) -> str:
    return f'"tag:id::{card}"'
