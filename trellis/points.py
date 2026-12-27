"""Exam points: what each is worth, and which cards teach it. The plan measures coverage on these."""

from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass, field

HELD_CARDS = 3  # a point is held once about this many of its cards are; a point taught by ten cards does not need all ten
SECONDARY_POINT = 0.5  # a card's points after its primary one count this much


@dataclass
class PointModel:
    """Exam points: what each is worth, and which cards teach it (primary first). With this the plan measures coverage
    on points, not topics: a point is covered when it is held, however many other cards its topic has."""
    weight: dict[str, float]
    cards: dict[str, list[str]]
    prereq: dict[str, list[str]] = field(default_factory=dict)  # point -> the points to learn before it

    def mastery(self, card_mastery: dict[str, float]) -> dict[str, float]:
        """Point -> the mean of its best `HELD_CARDS` cards, so an unseen extra card does not count against it."""
        held: dict[str, list[float]] = defaultdict(list)
        for cid, ks in self.cards.items():
            for k in ks:
                held[k].append(card_mastery.get(cid, 0.0))
        return {k: sum(sorted(v, reverse=True)[:HELD_CARDS]) / min(HELD_CARDS, len(v)) for k, v in held.items()}

    def coverage(self, card_mastery: dict[str, float]) -> float:
        """The share of all point weight that is held."""
        held = self.mastery(card_mastery)
        total = sum(self.weight.get(k, 0.0) for k in held) or 1.0
        return sum(self.weight.get(k, 0.0) * m for k, m in held.items()) / total

    def card_value(self, cid: str, held: dict[str, float] | None = None) -> float:
        """What learning this card is worth: its points' weight, shared among the cards needed, on what of them is not
        `held` (nothing, by default)."""
        n = self.teaching_cached()
        return sum(self.weight.get(k, 0.0) * (1.0 if i == 0 else SECONDARY_POINT) / max(1.0, min(HELD_CARDS, n[k]))
                   * (1 - (held or {}).get(k, 0.0)) for i, k in enumerate(self.cards.get(cid, [])))

    def teaching_cached(self) -> dict[str, float]:
        """Point -> how many cards teach it (a secondary point counts `SECONDARY_POINT`)."""
        if not hasattr(self, "_teaching"):
            out: dict[str, float] = defaultdict(float)
            for ks in self.cards.values():
                for i, k in enumerate(ks):
                    out[k] += 1.0 if i == 0 else SECONDARY_POINT
            self._teaching = out
        return self._teaching
