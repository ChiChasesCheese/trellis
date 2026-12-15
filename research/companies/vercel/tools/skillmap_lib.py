"""Leaf record for the Vercel skill map."""
from dataclasses import dataclass, field
from typing import List

@dataclass
class Leaf:
    id: str
    area: str
    q: str
    w: int
    status: str            # covered | thin | missing
    req: List[str]
    pts: List[str]
    cards: List[str]
    why: str
    home: str
    note: str
    ev: str

def L(id, area, q, w, status, req, pts, cards, why, home, note, ev):
    assert status in ("covered", "thin", "missing"), id
    assert 1 <= w <= 5, id
    return Leaf(id, area, q, w, status, req, pts, cards, why, home, note, ev)
