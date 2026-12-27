"""Align a live Anki collection's deck tree to the current skeleton.

Anki identifies decks by name and its .apkg importer never moves existing
cards, so any skeleton restructuring (renamed branch, split leaf, new
ordinal) strands previously imported cards in stale decks. This module
talks to the AnkiConnect add-on (desktop Anki, add-on code 2055492159)
and converges the collection:

  1. every card carries a stable hierarchical tag (domain::node::path,
     rewritten on each import), so cards are moved to the deck the
     current skeleton derives for their node;
  2. decks under the domain root that end up with zero cards are deleted.

Run AFTER importing the freshly built .apkg (the import updates tags),
then sync to AnkiWeb so mobile picks it up.
"""

from __future__ import annotations

import json
import re
import time
import urllib.request
from pathlib import Path
from collections.abc import Iterator
from typing import Callable

from .skeleton import Skeleton, Study
from .traces import (TYPE_RELEARNING, Trace, TraceFile, card_id_from_tags,
                     now_stamp)

DEFAULT_URL = "http://127.0.0.1:8765"
# A note mirrored from a deck another tool owns; see trellis/adopt.py.
ADOPTED_TAG = "trellis::adopted"
RETIRED_TAG = "trellis::retired"      # set by `trellis retire`; align leaves these cards where they are
ARCHIVE_DECK = "📦 其他::归档"


class AnkiConnectError(RuntimeError):
    pass


class PositionsLocked(AnkiConnectError):
    """This AnkiConnect refuses to write a card's `due` (newer releases keep
    scheduling state behind native commands, and none of them repositions a
    new card). New cards then stay in the order they were imported."""

    def __init__(self, count: int):
        super().__init__(f"{count} new card(s) left in import order: this AnkiConnect "
                         "cannot write new-card positions")
        self.count = count


# Anki answers these while a sync it was asked for is still running in the
# background: `sync` returns before it finishes, so the next call races it.
BUSY = ("Collection lifecycle operation is active", "A collection operation is active")


TIMEOUT = 600   # seconds: a sync, or the fields of a few thousand cards, takes minutes on a large collection
BATCH = 100     # cards or notes asked for in one call


def invoke(action: str, url: str = DEFAULT_URL, retries: int = 60, wait: float = 3.0,
           **params) -> object:
    """One AnkiConnect call; waits out a collection that is busy syncing. The only client in the repository (ADR 0022)."""
    for _ in range(retries):
        try:
            return _invoke_once(action, url, **params)
        except AnkiConnectError as exc:
            if not any(b in str(exc) for b in BUSY):
                raise
            time.sleep(wait)
    return _invoke_once(action, url, **params)


def _invoke_once(action: str, url: str = DEFAULT_URL, **params) -> object:
    payload = json.dumps({"action": action, "version": 6, "params": params}).encode()
    req = urllib.request.Request(
        url, data=payload, headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            data = json.loads(resp.read())
    except OSError as exc:
        raise AnkiConnectError(
            f"cannot reach AnkiConnect at {url} — is desktop Anki running "
            "with the AnkiConnect add-on (code 2055492159)?"
        ) from exc
    if data.get("error"):
        raise AnkiConnectError(f"{action}: {data['error']}")
    return data["result"]


def batches(items: list, size: int = BATCH) -> Iterator[list]:
    """`items` in slices that AnkiConnect can answer in one call."""
    for start in range(0, len(items), size):
        yield items[start:start + size]


def cards_info(ids: list[int], call: Callable = invoke, url: str | None = None) -> list[dict]:
    """What Anki knows of these cards, in the order asked, however many there are. `url` is passed on when given."""
    return [row for chunk in batches(ids) for row in call("cardsInfo", *_at(url), cards=chunk)]


def notes_info(ids: list[int], call: Callable = invoke, url: str | None = None) -> list[dict]:
    """The same for notes: tags and fields."""
    return [row for chunk in batches(ids) for row in call("notesInfo", *_at(url), notes=chunk)]


def reviews_of(ids: list[int], call: Callable = invoke, url: str | None = None) -> Iterator[tuple[str, list[dict]]]:
    """The review log of these cards, one batch at a time: (card id, entries) pairs (AnkiConnect `getReviewsOfCards`;
    reads, writes nothing). A collection's whole log is never held at once."""
    for chunk in batches(ids):
        yield from (call("getReviewsOfCards", *_at(url), cards=chunk) or {}).items()


def _at(url: str | None) -> tuple[str, ...]:
    return (url,) if url else ()


def _quoted(name: str) -> str:
    """A deck name safe inside a quoted Anki search: its own quotes,
    backslashes and wildcards (`*`, `_`) are escaped."""
    return "".join("\\" + ch if ch in '\\"*_' else ch for ch in name)


_NUMBERED = re.compile(r"^\d+ ")


def planner_owned(current: str, target: str) -> bool:
    """True when a card sits in a numbered top-level deck (`2 算法模式识别`, `5 系统设计高频题`: the daily and view
    decks the planners fill) and its target deck is under a different top-level deck. `align` leaves such a card
    alone; a card moving within one top-level deck is still aligned."""
    top = current.split("::", 1)[0]
    return bool(_NUMBERED.match(top)) and top != target.split("::", 1)[0]


def align(skeleton: Skeleton, call: Callable = invoke, url: str = DEFAULT_URL) -> dict:
    """Move mis-decked cards and drop empty stale decks. Returns
    {'moved': int, 'deleted': [names]}. Cards the planners own (see `planner_owned`) and retired cards stay put."""
    moved = 0
    for node in skeleton.walk():
        deck = skeleton.deck_name(node)
        tag = skeleton.domain + "::" + node.id.replace(".", "::")
        # tag:X also matches child tags, so exclude them — a card belongs
        # to exactly the deck of the node its own tag names. An adopted
        # note was authored by another tool and stays in the deck that
        # tool put it in. A retired card (`trellis retire`) is parked in the
        # archive deck on purpose and keeps its node tag: leave it there.
        query = (f'tag:{tag} -tag:{tag}::* -tag:{ADOPTED_TAG} -tag:{RETIRED_TAG} '
                 f'-deck:"{_quoted(ARCHIVE_DECK)}" -deck:"{_quoted(deck)}"')
        card_ids = call("findCards", url, query=query)
        if card_ids:
            rows = {r["cardId"]: r["deckName"] for r in call("cardsInfo", url, cards=card_ids)}
            card_ids = [c for c in card_ids if not planner_owned(rows.get(c, ""), deck)]
        if card_ids:
            call("createDeck", url, deck=deck)
            call("changeDeck", url, cards=card_ids, deck=deck)
            moved += len(card_ids)

    root = skeleton.root_deck
    stale = []
    for name in call("deckNames", url):
        if name == root or name.startswith(root + "::"):
            # deck:X matches subdecks too, so empty means the whole
            # subtree is empty and safe to delete
            if not call("findCards", url, query=f'deck:"{_quoted(name)}"'):
                stale.append(name)
    # Deleting a deck deletes its subdecks, so asking for a stale parent and
    # its stale child in one call fails on the child: send only the topmost.
    top = [n for n in stale if not any(n.startswith(o + "::") for o in stale)]
    if top:
        call("deleteDecks", url, decks=top, cardsToo=True)
    return {"moved": moved, "deleted": stale}


def pull(
    skeleton: Skeleton,
    call: Callable = invoke,
    url: str = DEFAULT_URL,
) -> TraceFile:
    """Read this domain's review history back out of Anki.

    This is the only function in Trellis that asks Anki a question. It
    writes nothing and decides nothing: it returns Traces, and
    `trellis/hold.py` does the thinking, from a file, offline. See
    docs/adr/0004.

    A note can own several cards (every cloze deletion is one), and the
    note is only as well held as its weakest card — so reps and lapses
    sum across a note's cards while the interval takes the minimum.
    """
    note_ids = call("findNotes", url, query=f"tag:{skeleton.domain}::*")
    if not note_ids:
        return TraceFile(domain=skeleton.domain, pulled_at=now_stamp(), traces={})

    notes = call("notesInfo", url, notes=note_ids)
    card_ids: list[int] = []
    card_owner: dict[int, str] = {}
    unmapped = 0
    for note in notes:
        card_id = card_id_from_tags(note.get("tags") or [])
        if card_id is None:
            # Imported before `build` started writing the id:: tag. One
            # `trellis anki-push` repairs every one of them.
            unmapped += 1
            continue
        for cid in note.get("cards") or []:
            card_ids.append(cid)
            card_owner[cid] = card_id

    traces: dict[str, Trace] = {}
    for row in call("cardsInfo", url, cards=card_ids) if card_ids else []:
        owner = card_owner.get(row.get("cardId"))
        if owner is None:
            continue
        existing = traces.get(owner)
        trace = trace_from_row(owner, row)
        traces[owner] = trace if existing is None else weakest(existing, trace)

    return TraceFile(domain=skeleton.domain, pulled_at=now_stamp(),
                     traces=traces, unmapped=unmapped)


def trace_from_row(owner: str, row: dict) -> Trace:
    """One Trace from one `cardsInfo` row."""
    return Trace(
        card_id=owner,
        reps=int(row.get("reps") or 0),
        lapses=int(row.get("lapses") or 0),
        interval=int(row.get("interval") or 0),
        ease=(row.get("factor") or 0) / 1000,
        type=int(row.get("type") or 0),
        due=int(row.get("due") or 0),
        last_review=int(row.get("mod") or 0),
    )


def weakest(a: Trace, b: Trace) -> Trace:
    """Fold a note's second card into the first: the note is held only as
    well as the card that holds worst."""
    return Trace(
        card_id=a.card_id,
        reps=a.reps + b.reps,
        lapses=a.lapses + b.lapses,
        interval=min(a.interval, b.interval),
        ease=min(a.ease, b.ease) or max(a.ease, b.ease),
        # relearning on any card means the note is not held today
        type=max(a.type, b.type) if TYPE_RELEARNING in (a.type, b.type)
        else min(a.type, b.type),
        due=min(a.due, b.due),
        last_review=max(a.last_review, b.last_review),
    )


TYPE_NEW = 0
# Anki's own numbers for the options a Study sets (deck_config.proto, checked
# against Anki 26.8.1): gather new cards by lowest position, and show them in
# the order gathered.
GATHER_LOWEST_POSITION, SORT_AS_GATHERED = 1, 1
NEW_MIX = {"mixed": 0, "reviews-first": 1, "new-first": 2}
PRESET_PREFIX = "Trellis · "


def sequence_new(skeleton: Skeleton, ordered: list[str], call: Callable = invoke,
                 url: str = DEFAULT_URL) -> int:
    """Give every *new* card of this domain the position its card holds in
    `ordered` (card ids, first to last). Returns how many were moved.

    An import places a note it has never seen and leaves one it has where it
    was, so a collection drifts from the vault the first time anything is
    reordered, inserted, or declared core. This converges it. Only cards
    Anki still calls new are touched: once a card has been answered its
    `due` is a date the scheduler chose, and that is not ours to write.
    """
    place = {card_id: i for i, card_id in enumerate(ordered, start=1)}
    note_ids = call("findNotes", url, query=f"tag:{skeleton.domain}::*")
    if not note_ids:
        return 0
    wanted: dict[int, int] = {}
    for note in notes_info(note_ids, call, url):
        card_id = card_id_from_tags(note.get("tags") or [])
        if card_id in place and ADOPTED_TAG not in (note.get("tags") or []):
            for cid in note.get("cards") or []:
                wanted[cid] = place[card_id]
    moves = [(row["cardId"], wanted[row["cardId"]])
             for row in cards_info(list(wanted), call, url)
             if int(row.get("type") or 0) == TYPE_NEW and row.get("due") != wanted[row["cardId"]]]
    start = 0
    for chunk in batches(moves):
        results = call("multi", url, actions=[
            {"action": "setSpecificValueOfCard",
             "params": {"card": cid, "keys": ["due"], "newValues": [position]}}
            for cid, position in chunk])
        failed = [r for r in results if r != [True]]
        if failed and "native scheduling" in str(failed[0]):
            raise PositionsLocked(len(moves) - start)
        if failed:
            raise AnkiConnectError(f"could not reposition {len(failed)} card(s): {failed[0]}")
        start += len(chunk)
    return len(moves)


def apply_study(skeleton: Skeleton, study: Study, call: Callable = invoke,
                url: str = DEFAULT_URL) -> str:
    """Put the domain's decks on a preset of their own that deals new cards
    by position, and carries the domain's Pace where it sets one. Returns a
    line saying what is now in force.

    The preset is cloned from whatever the domain's root deck was using, so
    everything Trellis has no opinion on — FSRS parameters, learning steps,
    timers — comes along unchanged; and the preset it was cloned from, which
    the rest of the collection usually shares, is never written to.
    """
    root = skeleton.root_deck
    # only the decks this skeleton owns: other domains may live under the same root (LeetCode Tops::24, ::28 ...)
    # and keep their own presets
    owned = {root} | {skeleton.deck_name(n) for n in skeleton.walk()}
    decks = [d for d in call("deckNames", url) if d in owned]
    if not decks:
        return "no decks yet"
    name = PRESET_PREFIX + skeleton.title
    config = call("getDeckConfig", url, deck=root)
    if config["name"] != name:
        config = {**config, "id": call("cloneDeckConfigId", url, name=name, cloneFrom=config["id"]),
                  "name": name}
    wanted = {"newGatherPriority": GATHER_LOWEST_POSITION, "newSortOrder": SORT_AS_GATHERED}
    if study.mix is not None:
        wanted["newMix"] = NEW_MIX[study.mix]
    if any(config.get(k) != v for k, v in wanted.items()) \
            or (study.new_per_day is not None and config["new"]["perDay"] != study.new_per_day) \
            or (study.reviews_per_day is not None and config["rev"]["perDay"] != study.reviews_per_day):
        config.update(wanted)
        if study.new_per_day is not None:
            config["new"]["perDay"] = study.new_per_day
        if study.reviews_per_day is not None:
            config["rev"]["perDay"] = study.reviews_per_day
        call("saveDeckConfig", url, config=config)
    call("setDeckConfigId", url, decks=decks, configId=config["id"])

    if not study.sets_pace:
        return f"new cards dealt by position (preset '{name}')"
    limits = " + ".join(part for part in (
        f"{study.new_per_day} new" if study.new_per_day is not None else "",
        f"{study.reviews_per_day} review(s)" if study.reviews_per_day is not None else "") if part)
    said = ", ".join(part for part in (study.mix or "", f"{limits} a day" if limits else "") if part)
    return f"pace: {said} (preset '{name}')"


def push(
    skeleton: Skeleton,
    apkg: Path,
    call: Callable = invoke,
    url: str = DEFAULT_URL,
    ordered: list[str] | None = None,
) -> dict:
    """Publish a freshly built deck into the running Anki and out to AnkiWeb.

    The order matters and is the whole point of having this as one
    command. Syncing *first* pulls whatever the phone reviewed since the
    last push, so the import lands on top of current scheduling instead
    of a stale collection. Only then is the package imported, aligned to
    the skeleton's decks, and pushed back out — so the phone ends up with
    the new cards and its own review history intact.
    """
    steps: list[str] = []

    call("sync", url)
    steps.append("pulled from AnkiWeb")

    call("importPackage", url, path=str(Path(apkg).resolve()))
    steps.append(f"imported {Path(apkg).name}")

    moved = align(skeleton, call=call, url=url)
    steps.append(f"moved {moved['moved']} card(s), removed "
                 f"{len(moved['deleted'])} stale deck(s)")

    # The package numbered its cards, but only the ones this collection had
    # never seen took the number. Converge the rest, then make sure the decks
    # deal by that number at all (ADR 0010).
    if ordered is not None:
        try:
            steps.append(f"sequenced {sequence_new(skeleton, ordered, call=call, url=url)} new card(s)")
        except PositionsLocked as exc:
            steps.append(str(exc))
        steps.append(apply_study(skeleton, skeleton.study, call=call, url=url))

    call("sync", url)
    steps.append("pushed to AnkiWeb")

    return {"steps": steps, **moved}


class ReviewedNotes(AnkiConnectError):
    """`delete_notes` refused: a note it was asked to delete has been reviewed (ADR 0016)."""


def _safe_name(deck: str) -> str:
    return "".join(c if c.isalnum() or c in "-_" else "_" for c in deck) or "deck"


def _has_history(row: dict) -> bool:
    """A card row that shows it was studied: reps, lapses or a type other than new (0)."""
    return bool(int(row.get("reps") or 0) > 0 or int(row.get("lapses") or 0) > 0 or int(row.get("type") or 0) != 0)


def delete_notes(notes: list[int], call: Callable = invoke, url: str = DEFAULT_URL, *,
                 lose_history: bool = False, backup: str | Path | None = None) -> dict:
    """The only place in Trellis that deletes notes (a test greps for any other `deleteNotes`).

    A note with a review on any of its cards (reps, lapses, a non-new type, or any revlog entry, so a card reset
    with `forgetCards` still counts) is never deleted unless the caller says `lose_history=True` and names a
    `backup` directory: each deck the notes sit in is then exported there with its scheduling first, so the history
    can be imported back. Retiring a reviewed note means `trellis retire`, which archives it instead. Returns
    {'deleted': n, 'reviewed': n, 'exported': [paths]}."""
    if not notes:
        return {"deleted": 0, "reviewed": 0, "exported": []}
    cards = [cid for note in notes_info(notes, call, url) for cid in note.get("cards") or []]
    rows = cards_info(cards, call, url)
    reviewed = {int(r["note"]) for r in rows if _has_history(r)}
    owner = {int(r["cardId"]): int(r["note"]) for r in rows}
    # a card reset with forgetCards keeps its revlog
    reviewed |= {owner[int(c)] for c, log in reviews_of(cards, call, url) if log and int(c) in owner}
    exported: list[str] = []
    if reviewed:
        if not (lose_history and backup):
            raise ReviewedNotes(f"{len(reviewed)} of {len(notes)} note(s) have reviews; refusing to delete them "
                                "(ADR 0016: retire them with `trellis retire`, or pass lose_history=True and a backup)")
        target = Path(backup)
        target.mkdir(parents=True, exist_ok=True)
        for deck in sorted({r["deckName"] for r in rows}):
            path = target / f"{_safe_name(deck)}.apkg"
            if not call("exportPackage", url, deck=deck, path=str(path.resolve()), includeSched=True):
                raise AnkiConnectError(f"could not export {deck!r} to {path}; nothing was deleted")
            exported.append(str(path))
    call("deleteNotes", url, notes=list(notes))
    return {"deleted": len(notes), "reviewed": len(reviewed), "exported": exported}
