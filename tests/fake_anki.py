"""A collection that imports real packages, remembers reviews, and deals a day.

Not a script of canned answers. It opens the .apkg `build` really produced and
keeps what it finds the way Anki's importer does — a note it already has
keeps its scheduling *and its position*, only its tags are rewritten — and it
answers the AnkiConnect actions Trellis uses in the shapes the real one was
observed to return (2026-09-19, Anki 26.8.1).

`today()` is the part a person would see: which cards a deck shows, in what
order, under the options the deck has been given. It follows the v3
scheduler's rules for the options Trellis sets and no others.
"""

from __future__ import annotations

import copy
import json
import sqlite3
import tempfile
import zipfile
from pathlib import Path

DEFAULT_PRESET = {
    "id": 1, "name": "Default", "newMix": 0, "newGatherPriority": 0, "newSortOrder": 0,
    "new": {"perDay": 50, "order": 0}, "rev": {"perDay": 50},
}


class FakeAnki:
    def __init__(self):
        self.notes: dict[str, dict] = {}     # guid -> {noteId, tags}
        self.cards: dict[int, dict] = {}     # cardId -> row
        self.presets: dict[int, dict] = {1: copy.deepcopy(DEFAULT_PRESET)}
        self.deck_preset: dict[str, int] = {}
        self.calls: list[str] = []
        self.revlog: dict[int, list[dict]] = {}

    # -- what AnkiConnect answers ------------------------------------------------
    def __call__(self, action, url=None, **params):
        self.calls.append(action)
        handler = getattr(self, f"_{action}", None)
        if handler is None:
            raise AssertionError(f"Trellis must not call {action}")
        return handler(**params)

    def _sync(self):
        return None

    def _importPackage(self, path):
        with zipfile.ZipFile(path) as z, tempfile.TemporaryDirectory() as tmp:
            z.extract("collection.anki2", tmp)
            db = sqlite3.connect(Path(tmp) / "collection.anki2")
            decks = {int(k): v["name"] for k, v in
                     json.loads(db.execute("select decks from col").fetchone()[0]).items()}
            rows = db.execute("select n.guid, n.tags, c.did, c.due from notes n "
                              "join cards c on c.nid = n.id").fetchall()
            db.close()
        for guid, tags, did, due in rows:
            known = guid in self.notes
            note = self.notes.setdefault(guid, {"noteId": len(self.notes) + 1, "tags": []})
            note["tags"] = tags.split()
            if not known:
                cid = note["noteId"] * 10
                self.cards[cid] = {"cardId": cid, "note": note["noteId"], "deckName": decks[did],
                                   "reps": 0, "lapses": 0, "interval": 0, "factor": 2500,
                                   "type": 0, "queue": 0, "due": due, "mod": 0}
        return True

    def _findNotes(self, query):
        prefix = query.removeprefix("tag:")
        if prefix.endswith("*"):
            prefix = prefix.removesuffix("*")
            return [n["noteId"] for n in self.notes.values() if any(t.startswith(prefix) for t in n["tags"])]
        return [n["noteId"] for n in self.notes.values()      # Anki's tag:x is x and x::children
                if any(t == prefix or t.startswith(prefix + "::") for t in n["tags"])]

    # -- what retire, move and delete_notes use ---------------------------------------------
    def add_note(self, card_id: str, tags=(), deck: str = "Demo", reps: int = 0) -> int:
        """One note (one card) tagged `id::<card_id>` plus `tags`, as a build and an import leave it."""
        note_id = len(self.notes) + 1
        self.notes[f"guid-{card_id}"] = {"noteId": note_id, "tags": [f"id::{card_id}", *tags]}
        cid = note_id * 10
        self.cards[cid] = {"cardId": cid, "note": note_id, "deckName": deck, "reps": reps, "lapses": 0,
                           "interval": 0, "factor": 2500, "type": 2 if reps else 0, "queue": 2 if reps else 0,
                           "due": note_id, "mod": 0}
        return note_id

    def note(self, card_id: str) -> dict:
        return next(n for n in self.notes.values() if f"id::{card_id}" in n["tags"])

    def _createDeck(self, deck):
        return 1

    def _changeDeck(self, cards, deck):
        for c in cards:
            self.cards[c]["deckName"] = deck
        return True

    def _suspend(self, cards):
        for c in cards:
            self.cards[c]["queue"] = -1
        return True

    def _addTags(self, notes, tags):
        for n in self.notes.values():
            if n["noteId"] in notes:
                n["tags"] += [t for t in tags.split() if t not in n["tags"]]
        return None

    def _removeTags(self, notes, tags):
        for n in self.notes.values():
            if n["noteId"] in notes:
                n["tags"] = [t for t in n["tags"] if t not in tags.split()]
        return None

    def _exportPackage(self, deck, path, includeSched=False):
        Path(path).write_bytes(b"apkg")
        return True

    def _deleteNotes(self, notes):
        gone = set(notes)
        self.notes = {g: n for g, n in self.notes.items() if n["noteId"] not in gone}
        self.cards = {c: r for c, r in self.cards.items() if r["note"] not in gone}
        return None

    def _notesInfo(self, notes):
        wanted = set(notes)
        return [{"noteId": n["noteId"], "tags": n["tags"], "cards": [n["noteId"] * 10]}
                for n in self.notes.values() if n["noteId"] in wanted]

    def _cardsInfo(self, cards):
        return [dict(self.cards[c]) for c in cards]

    def _findCards(self, query):
        if "-deck:" in query:                # align: tag:X -tag:X::* -tag:Y ... -deck:"D" ...
            return self._align_search(query)
        if query.startswith('deck:"'):
            return [c["cardId"] for c in self._under(query[6:-1])]
        raise AssertionError(f"unexpected search {query!r}")

    def _align_search(self, query):
        import re
        pos = re.findall(r'(?<![-\w])tag:(\S+)', query)
        neg = re.findall(r'-tag:(\S+)', query)
        decks = re.findall(r'-deck:"([^"]*)"', query)

        def has(tags, pat):
            if pat.endswith("*"):
                return any(t.startswith(pat[:-1]) for t in tags)
            return any(t == pat or t.startswith(pat + "::") for t in tags)

        out = []
        for n in self.notes.values():
            if not all(has(n["tags"], p) for p in pos) or any(has(n["tags"], p) for p in neg):
                continue
            for c in self.cards.values():
                if c["note"] == n["noteId"] and not any(c["deckName"] == d or c["deckName"].startswith(d + "::")
                                                        for d in decks):
                    out.append(c["cardId"])
        return out

    def _getReviewsOfCards(self, cards):
        return {str(c): list(self.revlog.get(c, [])) for c in cards}

    def reset(self, card_id: str):
        """What forgetCards leaves: a new card, the revlog kept."""
        card = self.card_of(card_id)
        self.revlog.setdefault(card["cardId"], []).append({"id": 1, "ease": 3})
        card.update(reps=0, lapses=0, interval=0, type=0, queue=0)

    def _deckNames(self):
        names = set()
        for c in self.cards.values():
            parts = c["deckName"].split("::")
            names |= {"::".join(parts[:i]) for i in range(1, len(parts) + 1)}
        return sorted(names)

    def _getDeckConfig(self, deck):
        return copy.deepcopy(self.presets[self.deck_preset.get(deck, 1)])

    def _cloneDeckConfigId(self, name, cloneFrom=1):
        new_id = max(self.presets) + 1
        self.presets[new_id] = {**copy.deepcopy(self.presets[cloneFrom]), "id": new_id, "name": name}
        return new_id

    def _saveDeckConfig(self, config):
        self.presets[config["id"]] = copy.deepcopy(config)
        return True

    def _setDeckConfigId(self, decks, configId):
        for deck in decks:
            self.deck_preset[deck] = configId
        return True

    def _setSpecificValueOfCard(self, card, keys, newValues, warning_check=False):
        if card not in self.cards:
            return [[False, f"Card was not found: {card}"]]
        self.cards[card].update(zip(keys, newValues))
        return [True]

    def _multi(self, actions):
        return [self(a["action"], **a.get("params", {})) for a in actions]

    # -- what a person with a phone does -------------------------------------------
    def card_of(self, card_id: str) -> dict:
        note = next(n for n in self.notes.values() if f"id::{card_id}" in n["tags"])
        return self.cards[note["noteId"] * 10]

    def review(self, card_id: str, *, reps: int, lapses: int = 0, interval: int, type: int = 2):
        self.card_of(card_id).update(reps=reps, lapses=lapses, interval=interval,
                                     type=type, queue=2, due=20000 + interval)

    def tagged(self, tag: str) -> list[str]:
        return sorted(self._id(n) for n in self.notes.values() if tag in n["tags"])

    def today(self, deck: str) -> list[str]:
        """The card ids `deck` would show today, in order. Every reviewed
        card counts as due, which is the hard case for a Pace."""
        cfg = self.presets[self.deck_preset.get(deck, 1)]
        new = [c for c in self._under(deck) if c["type"] == 0]
        if cfg["newGatherPriority"] == 1:                      # lowest position
            new.sort(key=lambda c: c["due"])
        else:                                                  # deck by deck
            new.sort(key=lambda c: (c["deckName"], c["due"]))
        new = new[: cfg["new"]["perDay"]]
        due = [c for c in self._under(deck) if c["type"] != 0][: cfg["rev"]["perDay"]]
        if cfg["newMix"] == 2:
            shown = new + due
        elif cfg["newMix"] == 1:
            shown = due + new
        else:
            shown = [c for pair in zip(new, due) for c in pair] + new[len(due):] + due[len(new):]
        by_note = {n["noteId"]: self._id(n) for n in self.notes.values()}
        return [by_note[c["note"]] for c in shown]

    def _under(self, deck):
        return [c for c in self.cards.values()
                if c["deckName"] == deck or c["deckName"].startswith(deck + "::")]

    @staticmethod
    def _id(note) -> str:
        return next(t for t in note["tags"] if t.startswith("id::")).removeprefix("id::")
