"""Hand what the reader marked on the Atlas to Anki, as real reviews (ADR 0020).

The page has three marks: missed, partly, recalled. They become Again, Hard and Good, answered through Anki's own
scheduler, so Anki still decides when a card comes back. Nothing here computes a due date.

A mark is left out when Anki knows better: the card was already answered there today or since the mark was made, is
suspended or buried, or is not in the collection. `plan` only reads; `apply` plans again, then writes.
"""
from __future__ import annotations

import json
import re
import time
from collections import Counter
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Callable

from .anki import AnkiConnectError, invoke
from .traces import ID_TAG_PREFIX, card_id_from_tags

CARD_ID = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$")
MOST = 500
CHUNK = 40
LOG = Path.home() / ".local/state/trellis/atlas-marks.jsonl"
EASE = {1: 1, 2: 2, 3: 3}  # missed -> Again, partly -> Hard, recalled -> Good


@dataclass
class Mark:
    id: str
    g: int
    at: int  # ms


@dataclass
class Row:
    id: str
    g: int
    #: None: it will be written. Otherwise why not: today | newer | suspended | buried | missing
    skip: str | None
    #: never answered in Anki: writing it starts its reviews
    new: bool
    cards: list[int]


def read_marks(raw: object) -> list[Mark]:
    """The request's marks, checked: the page is ours, but the port is open to anything on this machine."""
    if not isinstance(raw, list) or len(raw) > MOST:
        raise ValueError(f"marks: a list of at most {MOST}")
    out: dict[str, Mark] = {}
    for m in raw:
        if not isinstance(m, dict) or not isinstance(m.get("id"), str) or not CARD_ID.match(m["id"]):
            raise ValueError("marks: a card id is not valid")
        if type(m.get("g")) is not int or m["g"] not in EASE or type(m.get("at")) is not int or m["at"] < 0:
            raise ValueError(f"marks: {m['id']} has no valid grade or time")
        if m["id"] not in out or out[m["id"]].at < m["at"]:
            out[m["id"]] = Mark(m["id"], m["g"], m["at"])
    return list(out.values())


def _tags(ids: list[str]) -> str:
    return " or ".join('"tag:' + ID_TAG_PREFIX + i.replace("_", "\\_") + '"' for i in ids)


def plan(marks: list[Mark], call: Callable = invoke) -> list[Row]:
    owner: dict[int, str] = {}
    for i in range(0, len(marks), CHUNK):
        notes = call("findNotes", query=_tags([m.id for m in marks[i:i + CHUNK]]))
        for note in call("notesInfo", notes=notes) if notes else []:
            card_id = card_id_from_tags(note.get("tags") or [])
            for cid in note.get("cards") or []:
                owner[cid] = card_id
    if not owner:
        return [Row(m.id, m.g, "missing", False, []) for m in marks]
    ids = list(owner)
    info = {r["cardId"]: r for r in call("cardsInfo", cards=ids)}
    today = set(call("findCards", query="rated:1"))
    reviews = {int(k): max((r["id"] for r in v), default=0)
               for k, v in call("getReviewsOfCards", cards=[str(i) for i in ids]).items()}
    rows = []
    for m in marks:
        mine = [c for c in ids if owner[c] == m.id and c in info]
        live = [c for c in mine if info[c]["queue"] >= 0]
        skip = None
        if not mine:
            skip = "missing"
        elif not live:
            skip = "suspended" if any(info[c]["queue"] == -1 for c in mine) else "buried"
        elif any(c in today for c in mine):
            skip = "today"
        elif any(reviews.get(c, 0) > m.at for c in mine):
            skip = "newer"
        rows.append(Row(m.id, m.g, skip, all(info[c]["type"] == 0 for c in live) if live else False, live))
    return rows


def synced(call: Callable = invoke) -> None:
    """Phone and desktop first agree: `sync` answers before it has finished, the next call waits for it."""
    call("sync")
    call("deckNames")


def preview(marks: list[Mark], call: Callable = invoke) -> dict:
    synced(call)
    return {"rows": [_public(r) for r in plan(marks, call)]}


def apply(marks: list[Mark], new: bool, call: Callable = invoke, log: Path = LOG) -> dict:
    """Write the marks. `new`: also cards Anki has never shown. Cards go one by one: one refusal must not undo the rest."""
    synced(call)
    rows = plan(marks, call)
    written, failed = [], []
    for r in rows:
        if r.skip or (r.new and not new):
            continue
        try:
            ok = [call("answerCards", answers=[{"cardId": c, "ease": EASE[r.g]}]) == [True] for c in r.cards]
        except AnkiConnectError:
            ok = [False]
        (written if any(ok) else failed).append(r.id)
    if written:
        log.parent.mkdir(parents=True, exist_ok=True)
        done = set(written)
        with log.open("a", encoding="utf-8") as f:
            f.write(json.dumps({"at": int(time.time() * 1000), "rows": [asdict(r) for r in rows if r.id in done]}) + "\n")
    sent = True
    try:
        if written:
            synced(call)
    except AnkiConnectError:
        sent = False  # they are in the desktop collection; Anki sends them at its next sync
    left = Counter(r.skip or "new" for r in rows if r.id not in written and r.id not in failed)
    return {"rows": [_public(r) for r in rows], "written": written, "failed": failed, "left": dict(left), "sent": sent}


def _public(r: Row) -> dict:
    return {"id": r.id, "g": r.g, "skip": r.skip, "new": r.new}
