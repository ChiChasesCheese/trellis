"""Putting questions into Anki: a file of recognition questions, and the questions written from source cards.

A question is found again by its id (a hash of what it is about), so an import is safe to repeat: known questions are skipped, or with
`update` have only their text rewritten, so scheduling and Chi's Note stay.
"""
from __future__ import annotations

import datetime
import hashlib
import html
import json
from pathlib import Path
from typing import Callable

from trellis.anki import invoke

from ..inputs import sources as source_inputs
from ..model.backs import lc_number
from .backs import done, neighbours, source_back, tree_back, with_graph
from .bank import RECOG_MODELS, SETS, AlgorithmTree, append_records, choices, question_html, records, source_cards, source_groups
from .lint import lint_file, lint_from_sources, say
from .models import ensure_models


def _recog_deck(call: Callable) -> None:
    """The recognition deck on a preset of its own: the deck holds exactly what is meant to be answered."""
    cfg = SETS["recog"]
    call("createDeck", deck=cfg.deck)
    base = call("getDeckConfig", deck="4 碎片速刷")
    cid = call("cloneDeckConfigId", name=cfg.preset, cloneFrom=base["id"])
    if cid:
        call("setDeckConfigId", decks=[cfg.deck], configId=cid)
        conf = call("getDeckConfig", deck=cfg.deck)
        conf["new"]["perDay"], conf["rev"]["perDay"] = 9999, 9999
        # the day's cards are the next ones in plan order, shown shuffled: a run of one topic gives the answer away
        conf["newGatherPriority"], conf["newSortOrder"] = 0, 4
        conf["new"]["order"] = 1   # a new note takes the next position; the quick deck's preset inserts at random
        call("saveDeckConfig", config=conf)


def import_recog(path: Path, algorithm: AlgorithmTree | None, update: bool = False, only_lint: bool = False,
        call: Callable = invoke) -> int:
    """One recognition question per LeetCode problem, in its own deck; the back carries the problem's tree card."""
    cfg = SETS["recog"]
    questions = json.loads(path.read_text(encoding="utf-8"))
    bad = lint_file(questions)
    say(bad)
    if bad:
        print(f"{len({i for i, _ in bad})} of {len(questions)} questions fail the lint; nothing imported")
        return 1
    if only_lint:
        print(f"{len(questions)} questions pass the lint")
        return 0
    today = str(datetime.date.today())
    known = {q["id"]: q["note"] for q in records(cfg.questions)}
    if cfg.deck not in call("deckNames"):
        _recog_deck(call)
    notes, rows, updated = [], [], 0
    ensure_models(call)
    tree = with_graph(source_inputs.tree_cards(call), algorithm)
    if cfg.into not in call("deckNames"):   # sub-decks share the deck's preset, so its daily limit covers them together
        call("createDeck", deck=cfg.into)
        call("setDeckConfigId", decks=[cfg.into], configId=call("getDeckConfig", deck=cfg.deck)["id"])
    for q in questions:
        qid = f"{cfg.tag}-" + hashlib.sha1((q["topic"] + q.get("title", "") + q["question"]).encode()).hexdigest()[:10]
        if qid in known and not update:
            continue
        fields = {"Question": question_html(q), **choices(q, qid), "Why": html.escape(q["why"]), "Crumb": "模式识别",
                "Point": html.escape(q["point"])}
        # the problem's own card goes under the answer; a problem not on the tree yet gets it at the next `full`
        own = tree.get(lc_number(q.get("title", "")))
        fields["Full"] = tree_back(own) if own else ""
        if qid in known:   # --update: a corrected question replaces the text of its note; scheduling and the back stay
            call("updateNoteFields", note={"id": known[qid], "fields": fields})
            updated += 1
            continue
        notes.append({"deckName": cfg.into, "modelName": RECOG_MODELS[1] if isinstance(q["correct"], list) else RECOG_MODELS[0],
                "fields": fields,
                      "tags": [cfg.tag, f"{cfg.tag}::{today}", f"{cfg.tag}::id::{qid}", f"{cfg.tag}::leaf::{q['topic']}",
                               *([f"from::lct-{own['slug']}"] if own else [])],   # the card a derived note is built on
                      "options": {"allowDuplicate": True}})
        rows.append({"id": qid, "date": today, "topic": q["topic"], "point": q["point"], "source": [int(c) for c in q.get("source", [])],
                     "home": "", "title": q.get("title", "")})
    if notes:
        append_records("recog", rows, call("addNotes", notes=notes))
        call("sync")
    if updated:
        call("sync")
    print(f"{len(notes)} question(s) added to {cfg.into}" + (f", {updated} updated" if updated else ""))
    return 0


# ---------------------------------------------------------------- questions written from source cards

def ensure_deck(kind: str, groups: list[tuple[str, str]], call: Callable = invoke) -> None:
    """The set's deck and one sub-deck per group, all on a preset of the set's own, cloned from the recognition deck's."""
    cfg = SETS[kind]
    ensure_models(call)
    names = set(call("deckNames"))
    wanted = [cfg.deck] + [f"{cfg.deck}::{g}" for g, _ in groups if g]
    if cfg.deck not in names:
        call("createDeck", deck=cfg.deck)
        cid = call("cloneDeckConfigId", name=cfg.preset, cloneFrom=call("getDeckConfig", deck=SETS["recog"].deck)["id"])
        if cid:
            call("setDeckConfigId", decks=[cfg.deck], configId=cid)
            conf = call("getDeckConfig", deck=cfg.deck)
            conf["new"]["perDay"], conf["rev"]["perDay"] = cfg.per_day, 9999
            # sub-decks in order, then position; reviews mixed in (Chi 2026-12-03)
            conf["newGatherPriority"], conf["newSortOrder"], conf["newMix"] = 0, 1, 0
            conf["new"]["order"] = 1
            call("saveDeckConfig", config=conf)
    cid = call("getDeckConfig", deck=cfg.deck)["id"]
    for d in wanted[1:]:
        if d not in names:
            call("createDeck", deck=d)
        call("setDeckConfigId", decks=[d], configId=cid)


def import_sourced(kind: str, questions: list[dict], update: bool, src: list[dict] | None = None, call: Callable = invoke) -> int:
    """One question per source card, tied to it by the card's id, in the source deck's own order."""
    cfg = SETS[kind]
    src = src or source_cards(kind, call)
    by_id = {s["id"]: s for s in src}
    bad = lint_from_sources(kind, questions, set(by_id))
    say(bad)
    if bad:
        print("nothing imported")
        return 1
    ensure_deck(kind, source_groups(kind), call)
    groups = neighbours(src)
    have = done(kind)
    titles = {**{k: v["title"] for k, v in have.items()}, **{q["source"]: q["title"] for q in questions}}
    today = str(datetime.date.today())
    notes, rows, updated = [], [], 0
    for q in questions:
        s = by_id[q["source"]]
        qid = f"{cfg.tag}-" + hashlib.sha1(q["source"].encode()).hexdigest()[:10]
        if q["source"] in have and not update:
            continue
        fields = {"Question": question_html(q), **choices(q, qid), "Why": html.escape(q["why"]), "Crumb": html.escape(cfg.crumb),
                  "Point": html.escape(q["point"]), "Full": source_back(s, groups[s["deck"]], titles)}
        if q["source"] in have:
            call("updateNoteFields", note={"id": have[q["source"]]["note"], "fields": fields})
            updated += 1
            continue
        deck = f"{cfg.deck}::{s['group']}" if s["group"] else cfg.deck
        notes.append({"deckName": deck, "modelName": RECOG_MODELS[1] if isinstance(q["correct"], list) else RECOG_MODELS[0],
                "fields": fields,
                      "tags": [cfg.tag, f"{cfg.tag}::{today}", f"{cfg.tag}::id::{qid}", f"from::{q['source']}"],
                      "options": {"allowDuplicate": True}})
        rows.append({"id": qid, "date": today, "source": q["source"], "topic": q["topic"], "point": q["point"], "title": q["title"],
                "home": ""})
    if notes:
        append_records(kind, rows, call("addNotes", notes=notes))
    if notes or updated:
        call("sync")
    print(f"{len(notes)} question(s) added to {cfg.deck}" + (f", {updated} updated" if updated else ""))
    return 0
