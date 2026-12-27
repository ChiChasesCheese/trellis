"""The source cards of a test card, as they stand in Anki."""
from __future__ import annotations

import re
from typing import Callable

from trellis.anki import invoke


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
                back = re.sub(r'<details class="sec related-notes">.*\Z', "", n["fields"]["Answer"]["value"], flags=re.S)   # embedded neighbours: too long here
                out[ident] = {"front": n["fields"]["Question"]["value"], "back": back}
    return out
