"""The source cards of a test card, as they stand in Anki."""
from __future__ import annotations

import re
from typing import Callable

from trellis.anki import cards_info, invoke, notes_info
from trellis.traces import card_id_from_tags

from ..model.backs import lc_number, plain


def source_notes(idents: list[str], call: Callable = invoke) -> dict[str, dict]:
    """Card id -> {front, back}: the Question and Answer fields of the note tagged `id::<card id>`."""
    out: dict[str, dict] = {}
    wanted = sorted(set(idents))
    for i in range(0, len(wanted), 40):
        part = wanted[i:i + 40]
        nids = call("findNotes", query=" OR ".join(f'"tag:id::{x}"' for x in part))
        for n in call("notesInfo", notes=nids) if nids else []:
            ident = next((t[4:] for t in n["tags"] if t.startswith("id::") and t[4:] in part), None)
            if ident and "Question" in n["fields"] and "Answer" in n["fields"]:
                # embedded neighbours: too long here
                back = re.sub(r'<details class="sec related-notes">.*\Z', "", n["fields"]["Answer"]["value"], flags=re.S)
                out[ident] = {"front": n["fields"]["Question"]["value"], "back": back}
    return out


def tree_cards(call: Callable = invoke) -> dict[str, dict]:
    """LC number -> {slug, front, back, card} of the problem's card on the algorithm tree."""
    out = {}
    for n in notes_info(call("findNotes", query='"tag:id::lct-*" -"tag:id::lct-learn-*"'), call):
        front = n["fields"]["Question"]["value"]
        number = lc_number(front)
        slug = next((t[len("id::lct-"):] for t in n["tags"] if t.startswith("id::lct-")), "")
        if number and slug:
            out[number] = {"slug": slug, "front": front, "back": n["fields"]["Answer"]["value"], "card": n["cards"][0]}
    return out


def _title(front: str) -> str:
    m = re.search(r'<p class="title">(.*?)</p>', front, flags=re.S)
    return plain(re.sub(r'<span class="meta">.*?</span>', "", m.group(1) if m else front, flags=re.S), 200)[:40]


def source_cards(groups: list[tuple[str, str]], models: tuple[str, ...], call: Callable = invoke) -> list[dict]:
    """The source cards of a test set in study order: {id, group, deck, due, crumb, title, front, back}. `groups`: (name, Anki
    query) in study order. A note counts once, under the first group that has it; a note whose cards are all suspended is left out."""
    out, seen = [], set()
    for group, query in groups:
        by_note: dict[int, list[dict]] = {}
        for c in cards_info(call("findCards", query=query), call):
            if c["modelName"] in models:
                by_note.setdefault(c["note"], []).append(c)
        alive = {n: cs for n, cs in by_note.items() if n not in seen and any(c["queue"] != -1 for c in cs)}
        rows = []
        for n in notes_info(sorted(alive), call):
            ident = card_id_from_tags(n["tags"])
            if not ident:
                continue
            f = n["fields"]
            if "Text" in f:   # a cloze note: the text with its blanks filled is the whole card
                front = re.sub(r"\{\{c\d+::(.*?)(::.*?)?\}\}", r"<b>\1</b>", f["Text"]["value"], flags=re.S)
                back = ""
            else:
                front = f["Question"]["value"]
                back = re.sub(r'<details class="sec related-notes">.*\Z', "", f["Answer"]["value"], flags=re.S)
            first = min(alive[n["noteId"]], key=lambda c: (c["deckName"], c["due"]))
            rows.append({"id": ident, "group": group, "deck": first["deckName"], "due": first["due"], "front": front, "back": back,
                         "crumb": plain(f.get("Crumb", {}).get("value", ""), 120), "title": _title(front)})
            seen.add(n["noteId"])
        out += sorted(rows, key=lambda r: (r["deck"], r["due"], r["id"]))
    return out
