"""Build: compile skeleton + cards into an Anki .apkg via genanki.

Stability guarantees that make re-import safe:
  * model ids and deck ids are hashes of stable names
  * note guid is a hash of the card id — editing a card updates it in
    place on re-import; renaming the id makes Anki treat it as new
  * notes are added in skeleton study order, so new cards are introduced
    in the order the skeleton prescribes
"""

from __future__ import annotations

from pathlib import Path

import genanki

from .cards import Card
from .kp_footer import footers as kp_footers
from .readings import Reading
from .render import card_html, media
from .render.examples import LC_NUM, extra_related_html, load_extra_related, load_related
from .render.links import link_index, sources_html
from .render.note_types import cloze_model, note_fields, qa_model, stable_id
from .sequence import CORE_FIRST, CORE_TAG, core_leaves, sequence
from .skeleton import Skeleton
from .traces import ID_TAG_PREFIX


def build_package(
    skeleton: Skeleton,
    cards: list[Card],
    out_path: str | Path,
    readings: list[Reading] | None = None,
    vault: str | None = None,
    clippings: dict | None = None,
    cases: list | None = None,
    lang: str = "",
    order: str = CORE_FIRST,
) -> dict:
    """Write the .apkg. Returns {'notes': int, 'decks': int, 'path': str}."""
    media.USED.clear()
    readings = readings or []
    qa, cloze = qa_model(), cloze_model()
    decks: dict[str, genanki.Deck] = {}
    core = core_leaves(skeleton)
    related = _related_by_lc_number(skeleton)
    extra = load_extra_related() if related else {}
    links = link_index(skeleton, cards, readings, lang) if skeleton.fold else {}
    index = kp_footers(skeleton, cards)
    # The Sequence leaves out adopted cards — building one would put a second
    # copy of a note another tool owns into the collection. A card's place in
    # it is its new-card position: what a first import studies in. A
    # collection that already has the card keeps its old position through an
    # import, which is why `anki-push` sets it again afterwards (ADR 0010).
    notes = 0
    for position, card in enumerate(sequence(skeleton, cards, order), start=1):
        node = skeleton.by_id[card.node]
        crumb = " › ".join(n.title for n in node.path())
        footer = sources_html(skeleton, readings, card.node, vault, clippings, cases)
        question, answer = card.render(lang)
        if card.type == "qa":
            own = {int(x) for x in LC_NUM.findall(question.split("\n\n")[0])}
            back = (card_html(answer, related, own, fold=skeleton.fold, fold_code=skeleton.fold_code, links=links, node=card.node)
                    + extra_related_html(extra.get(card.id, []), related or {}, own) + index.get(card.id, "") + footer)
            model, fields = qa, [card_html(question), back, crumb]
        else:
            model, fields = cloze, [card_html(question) + footer, crumb]
        note = genanki.Note(model=model, fields=[*fields, *[""] * len(note_fields())],
                            guid=genanki.guid_for(f"trellis:{card.id}"), tags=_note_tags(skeleton, card, core), due=position)
        name = skeleton.deck_name(node)
        if name not in decks:
            decks[name] = genanki.Deck(stable_id(f"trellis:deck:{name}"), name)
        decks[name].add_note(note)
        notes += 1

    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    package = genanki.Package(list(decks.values()))
    package.media_files = sorted(str(f) for f in media.USED)
    package.write_to_file(out_path)
    return {"notes": notes, "decks": len(decks), "path": str(out_path)}


def _related_by_lc_number(skeleton: Skeleton) -> dict | None:
    """The related cards of the folders `examples_from` names (comma-separated); the first card found for an LC number wins."""
    if not skeleton.examples_from:
        return None
    related: dict = {}
    for folder in skeleton.examples_from.split(","):
        for n, v in load_related(Path(__file__).resolve().parents[1] / "vault" / folder).items():
            related.setdefault(n, v)
    return related


def _note_tags(skeleton: Skeleton, card: Card, core: set[str]) -> list[str]:
    tags = [skeleton.domain + "::" + card.node.replace(".", "::")] + card.tags
    if card.node in core:
        tags.append(CORE_TAG)
    if card.source:
        tags.append(f"src::{card.source}")
    # The note GUID is a hash of the card id and cannot be reversed,
    # so the id also travels as a tag — that is how `trellis pull`
    # reads a review history back onto the card that earned it.
    return tags + [ID_TAG_PREFIX + card.id]
