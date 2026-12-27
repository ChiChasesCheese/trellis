"""The cards due today in every deck, as Anki lists them."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Callable

from trellis.anki import invoke

from . import collection


@dataclass
class LeetCode:
    """What the reviews need to know of LeetCode cards: which problem a card is, how important the problem is."""
    importance: dict[str, float]
    slug_of: Callable[[str], str | None]


@dataclass
class Due:
    cards: list[dict]          # Anki's view of each card due or in its learning steps, not suspended
    ident: dict[int, str]      # Anki card id -> the card's id in the vault
    today: int                 # today as Anki counts review due dates


def read(call: Callable = invoke) -> Due:
    cards = collection.cards_of("is:due -is:suspended", call)
    return Due(cards, collection.idents(cards, call), collection.anki_today(call))
