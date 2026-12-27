"""A card's short name, one definition for the map, the table, search and the English overlay."""
from __future__ import annotations

import re

LABEL_MAX = 36  # characters in a card's label: the map, the table and search show a card by it


def _plain_text(s: str) -> str:
    s = re.sub(r"\{\{c\d+::(.*?)(?:::.*?)?\}\}", r"\1", s)  # cloze: the answer text in place
    s = re.sub(r"<[^>]+>", " ", s)
    s = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", s)
    s = re.sub(r"[#*`>_|~]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def card_label(q: str, card_id: str, most: int = 0) -> str:
    """A card's short name: the bold title it opens with, else its first line of text, at most LABEL_MAX characters (or `most`,
    for a language that needs more of them).
    Written into the export so the app and search use one definition."""
    m = re.match(r"\s*(?:\*\*(.+?)\*\*|__(.+?)__|<(?:b|strong)>(.+?)</(?:b|strong)>)", q, re.S)
    first = next((t for t in (_plain_text(line) for line in q.split("\n")) if t), "")
    text = (_plain_text(next(g for g in m.groups() if g is not None)) if m else first) or first
    if most and len(text) > most:            # words with spaces between them: cut there
        return text[:most].rsplit(" ", 1)[0].rstrip(",;:") + "…"
    return text[:LABEL_MAX - 1] + "…" if not most and len(text) > LABEL_MAX else (text or card_id)
