"""The importer's checks on a file of questions, before anything reaches Anki."""
from __future__ import annotations

import re

from ..model.backs import length_tell
from .bank import LIMITS


def lint(q: dict) -> list[str]:
    errs = []
    opts = q.get("options", [])
    right = q.get("correct")
    multi = isinstance(right, list)
    if not 3 <= len(opts) <= (5 if multi else 4):
        errs.append("needs 3 or 4 options (up to 5 when several are correct)")
    if multi:
        if not (2 <= len(right) < len(opts) and all(isinstance(i, int) and 0 <= i < len(opts) for i in right)):
            errs.append("multi-select: correct must list 2 or more option indexes, not all of them")
    elif not isinstance(right, int) or not 0 <= right < len(opts):
        errs.append("correct must be the index of one option (or a list of indexes for multi-select)")
    for key in ("question", "title", "statement"):
        if len(q.get(key, "")) > LIMITS[key]:
            errs.append(f"{key} over {LIMITS[key]} characters")
    if any(len(o) > LIMITS["option"] for o in opts):
        errs.append(f"an option over {LIMITS['option']} characters")
    if len(q.get("why", "")) > LIMITS["why"] or not q.get("why"):
        errs.append(f"why missing or over {LIMITS['why']} characters")
    if opts and max(map(len, opts)) > 2.5 * max(4, min(map(len, opts))):
        errs.append("option lengths differ too much (the longest gives the answer away)")
    if opts and isinstance(right, int) and 0 <= right < len(opts) and len(opts[right]) > 1.25 * max(len(o) for i,
            o in enumerate(opts) if i != right):
        errs.append("the correct option is much longer than every wrong one: lengthen a wrong option or shorten the right one")
    if any(re.search(r"以上|都对|都不对|全部正确", o) for o in opts):
        errs.append('no "all / none of the above" options')
    if len(set(opts)) != len(opts):
        errs.append("duplicate options")
    for key in ("topic", "point"):
        if not q.get(key):
            errs.append(f"missing {key}")
    if q.get("topic", "").startswith("leetcode") and not q.get("statement"):
        errs.append("an algorithm question needs a statement: what the problem asks, in one or two lines")
    return errs


def lint_file(questions: list[dict]) -> list[tuple[int, str]]:
    """(question number from 0, problem) for each fault; -1 stands for the whole file."""
    bad = [(i, e) for i, q in enumerate(questions) for e in lint(q)]
    single = [q for q in questions if isinstance(q.get("correct"), int) and len(q.get("options",
            [])) > 1 and 0 <= q["correct"] < len(q["options"])]
    _far, longest, shortest = length_tell([([len(o) for o in q["options"]], q["correct"]) for q in single])
    for n, word in ((longest, "longest"), (shortest, "shortest")):   # neither "pick the longest" nor "pick the shortest" may pass the test
        if len(single) >= 10 and n > 0.4 * len(single):
            bad.append((-1, f"the correct option is the {word} in {n} of {len(single)} questions (at most 40%): even them out"))
    return bad


def lint_from_sources(kind: str, questions: list[dict], known: set[str] | None = None) -> list[tuple[int, str]]:
    """The same for questions written from source cards: each names its card, once. `known`: the ids of the set's source cards."""
    for q in questions:
        q.setdefault("topic", f"{kind}::{q.get('source', '')}")
    bad = lint_file(questions)
    for i, q in enumerate(questions):
        if not q.get("source"):
            bad.append((i, "missing source (the id of the card the question is written from)"))
        elif known is not None and q["source"] not in known:
            bad.append((i, f"source {q['source']!r} is not a card of this set"))
        if not q.get("title"):
            bad.append((i, "missing title"))
    if len({q.get("source") for q in questions}) != len(questions):
        bad.append((-1, "two questions for one source card"))
    return bad


def say(bad: list[tuple[int, str]]) -> None:
    for i, e in bad:
        print(f"  question {i + 1}: {e}" if i >= 0 else f"  whole file: {e}")
