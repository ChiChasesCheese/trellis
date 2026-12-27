"""A company's branch in its sprint deck: its cards in, its problems folded into the pattern cards, its badges; and all of it back out.

The branch is a plan file beside the deck's own; the deck's entry in the plan config names it under `branches`, so every later deal keeps
it (sprint_decks.load_plan). Everything of one company carries its mark, so a repeat or a release touches no other company's badges.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Callable

from trellis.anki import invoke, notes_info
from trellis.render.examples import EXTRA_RELATED_LOCAL as EXTRA   # the build folds these groups out on the cards' backs

from ..inputs import collection, config, files
from ..model.branch import Problem, badges
from . import saved, sprint_decks


def plan_file(key: str) -> Path:
    return config.BRANCHES / f"{key}.plan.json"


def write(path: Path, data) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def _register(key: str, host: str, on: bool) -> dict:
    """Name the branch in its deck's config entry, or take it out. Returns the config as it now stands."""
    cfg = config.load()
    entry = next((e for e in sprint_decks.sprints(cfg) if e["deck"] == host), None)
    if entry is None:
        raise RuntimeError(f"no sprint deck {host!r} in {config.CONFIG}")
    name = str(plan_file(key).relative_to(config.ROOT))
    was = entry.get("branches", [])
    entry["branches"] = [*(b for b in was if b != name), name] if on and name not in was else [b for b in was if on or b != name]
    if entry["branches"] != was:
        saved.config_file(cfg)
    return cfg


def deal(key: str, spec: dict, probs: list[Problem], groups: dict[str, list], call: Callable = invoke) -> int:
    """Move the branch's cards in (its plan file is written already), fold `groups` into the pattern cards, set the badges.
    Safe to repeat. Returns the number of notes with a badge."""
    call("sync")
    for p in probs:   # a sprint deck finds a card by its id:: tag; recognition questions do not all carry one yet
        if p.recog_note and not p.pattern:
            call("addTags", notes=[p.recog_note], tags=f"id::{p.recog}")
    sprint_decks.deal(_register(key, spec["host"], on=True), spec["host"], call)
    unmark(spec, call)
    extra = files.extra_related(EXTRA)
    for card, more in groups.items():
        extra.setdefault(card, []).extend(more)
    write(EXTRA, dict(sorted(extra.items())))
    marked = 0
    for query, tags in badges(spec, probs).items():
        if notes := call("findNotes", query=query):
            call("addTags", notes=notes, tags=" ".join(sorted(tags)))
            marked += len(notes)
    call("sync")
    return marked


def release(key: str, spec: dict, call: Callable = invoke) -> int:
    """The interview is over: the cards go back, the badges and the folded problems go. Returns the number of notes unmarked."""
    sprint_decks.deal(_register(key, spec["host"], on=False), spec["host"], call)
    return unmark(spec, call)


def unmark(spec: dict, call: Callable = invoke) -> int:
    """Take this company's badges and folded groups off, whatever put them there."""
    prefix = f"标记::{spec['mark']}_"
    notes = notes_info(call("findNotes", query=f'"tag:{prefix}*"'), call=call)
    for n in notes:
        call("removeTags", notes=[n["noteId"]], tags=" ".join(t for t in n["tags"] if t.startswith(prefix)))
    left = {card: [g for g in groups if not g[0].startswith(spec["mark"] + " ")] for card, groups in files.extra_related(EXTRA).items()}
    write(EXTRA, {card: groups for card, groups in left.items() if groups})
    return len(notes)


def status(spec: dict, call: Callable = invoke) -> dict[str, tuple[int, int]]:
    """Sub-deck -> cards, cards seen."""
    out: dict[str, tuple[int, int]] = {}
    for c in collection.cards_of(collection.in_decks([f"{spec['host']}::{spec['label']}"]), call):
        n, seen = out.get(c["deckName"], (0, 0))
        out[c["deckName"]] = (n + 1, seen + (c["reps"] > 0))
    return dict(sorted(out.items()))
