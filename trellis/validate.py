"""Cross-validation: every card and reading must hang off the skeleton
correctly."""

from __future__ import annotations

from dataclasses import dataclass, field

from .cards import Card, leans_on_source, not_self_contained
from .links import LINK_COVERAGE_TARGET, coverage, leaves_without_readable_source
from .readings import Reading
from .skeleton import Skeleton


@dataclass
class Report:
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return not self.errors


def validate(
    skeleton: Skeleton,
    cards: list[Card],
    card_errors: list[str],
    readings: list[Reading] | None = None,
    reading_errors: list[str] | None = None,
    drills: list[Reading] | None = None,
    drill_errors: list[str] | None = None,
    clippings: dict | None = None,
    cases: list[Reading] | None = None,
    case_errors: list[str] | None = None,
    also_nodes: frozenset[str] | set[str] = frozenset(),
) -> Report:
    notes = list(readings or []) + list(drills or []) + list(cases or [])
    report = Report(
        errors=list(card_errors) + list(reading_errors or []) + list(drill_errors or [])
        + list(case_errors or [])
    )
    report.errors += _note_node_errors(notes, skeleton, also_nodes) + _card_errors(cards, skeleton, also_nodes)
    report.warnings += [w for w in (
        _leaning_on_source(cards), _bare_leaves(skeleton, cards), _not_self_contained(cards),
        _no_readable_source(skeleton, cards, readings or [], clippings),
        _low_link_coverage(skeleton, cards, readings or []),
    ) if w]
    return report


def _note_node_errors(notes: list[Reading], skeleton: Skeleton, also_nodes) -> list[str]:
    """Readings, drills and cases hanging on a node the skeleton lacks. A domain that reaches Anki through a merged view
    may hang its notes on that view's nodes too (`also_nodes`)."""
    return [f"{note.path}: node {node_id!r} not in skeleton"
            for note in notes for node_id in note.nodes
            if node_id not in skeleton.by_id and node_id not in also_nodes]


def _card_errors(cards: list[Card], skeleton: Skeleton, also_nodes) -> list[str]:
    """A wrong file name, a repeated id, a node the skeleton lacks."""
    errors: list[str] = []
    seen: dict[str, Card] = {}
    for card in cards:
        if card.path.stem != card.id:
            errors.append(f"{card.path}: filename must equal card id ({card.id}.md) — Obsidian wikilinks depend on it")
        if card.id in seen:
            errors.append(f"duplicate card id {card.id!r}: {seen[card.id].path} and {card.path}")
        else:
            seen[card.id] = card
        if card.node not in skeleton.by_id and card.node not in also_nodes:
            errors.append(f"{card.path}: node {card.node!r} not in skeleton")
    return errors


def _leaning_on_source(cards: list[Card]) -> str:
    leaning = [(c.id, leans_on_source(c.question + " " + c.answer + " " + c.text)) for c in cards]
    leaning = [(cid, phrase) for cid, phrase in leaning if phrase]
    if not leaning:
        return ""
    shown = ", ".join(f"{cid} ({phrase!r})" for cid, phrase in leaning[:6])
    return (f"{len(leaning)} card(s) lean on their source — a reviewer has no book "
            f"open, so state the advice as a fact: {shown}" + (" …" if len(leaning) > 6 else ""))


def _bare_leaves(skeleton: Skeleton, cards: list[Card]) -> str:
    covered = {c.node for c in cards}
    bare = [n.id for n in skeleton.leaves() if n.id not in covered]
    return f"{len(bare)} leaf node(s) have no cards yet: " + ", ".join(bare) if bare else ""


def _not_self_contained(cards: list[Card]) -> str:
    """A card is read alone, on a phone, months later; cards written on another machine never passed through the scaffold
    prompt that asks for that."""
    leaning = [(c, problems) for c in cards if (problems := not_self_contained(c))]
    if not leaning:
        return ""
    return (f"{len(leaning)} card(s) lean on context they do not carry: "
            + "; ".join(f"{c.path.name if c.path else c.id} — {problems[0]}" for c, problems in leaning[:3])
            + (f"; and {len(leaning) - 3} more" if len(leaning) > 3 else ""))


def _no_readable_source(skeleton: Skeleton, cards: list[Card], readings: list[Reading], clippings: dict | None) -> str:
    if not cards or clippings is None:
        return ""
    hunting = leaves_without_readable_source(skeleton, readings, clippings)
    if not hunting:
        return ""
    return (f"{len(hunting)} leaf/leaves have no archived, readable source — "
            "their cards point at a book or an index: " + ", ".join(hunting[:8]) + (" …" if len(hunting) > 8 else ""))


def _low_link_coverage(skeleton: Skeleton, cards: list[Card], readings: list[Reading]) -> str:
    if not cards:
        return ""
    linked, total = coverage(skeleton, cards, readings)
    if linked / total >= LINK_COVERAGE_TARGET:
        return ""
    return (f"link coverage {linked}/{total} ({linked / total:.0%}) is below the "
            f"{LINK_COVERAGE_TARGET:.0%} target — attach readings with URLs to the uncovered nodes")
