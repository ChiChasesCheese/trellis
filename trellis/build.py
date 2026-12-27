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

    def deck_for(node_id: str) -> genanki.Deck:
        name = skeleton.deck_name(skeleton.by_id[node_id])
        if name not in decks:
            decks[name] = genanki.Deck(stable_id(f"trellis:deck:{name}"), name)
        return decks[name]

    note_count = 0
    core = core_leaves(skeleton)
    related = None
    if skeleton.examples_from:  # comma-separated folders; the first card found for an LC number wins
        related = {}
        for folder in skeleton.examples_from.split(","):
            for n, v in load_related(Path(__file__).resolve().parents[1] / "vault" / folder).items():
                related.setdefault(n, v)
    # The Sequence leaves out adopted cards — building one would put a second
    # copy of a note another tool owns into the collection. A card's place in
    # it is its new-card position: what a first import studies in. A
    # collection that already has the card keeps its old position through an
    # import, which is why `anki-push` sets it again afterwards (ADR 0010).
    links = link_index(skeleton, cards, readings, lang) if skeleton.fold else {}
    index = kp_footers(skeleton, cards)
    extra = load_extra_related() if related else {}
    for position, card in enumerate(sequence(skeleton, cards, order), start=1):
        node = skeleton.by_id[card.node]
        crumb = " › ".join(n.title for n in node.path())
        tags = [skeleton.domain + "::" + card.node.replace(".", "::")] + card.tags
        if card.node in core:
            tags.append(CORE_TAG)
        if card.source:
            tags.append(f"src::{card.source}")
        # The note GUID is a hash of the card id and cannot be reversed,
        # so the id also travels as a tag — that is how `trellis pull`
        # reads a review history back onto the card that earned it.
        tags.append(ID_TAG_PREFIX + card.id)
        footer = sources_html(skeleton, readings, card.node, vault,
                               clippings, cases)
        question, answer = card.render(lang)
        own = {int(x) for x in LC_NUM.findall(question.split("\n\n")[0])}
        if card.type == "qa":
            note = genanki.Note(
                model=qa,
                fields=[
                    card_html(question),
                    card_html(answer, related, own, fold=skeleton.fold, fold_code=skeleton.fold_code, links=links, node=card.node)
                    + extra_related_html(extra.get(card.id, []), related or {}, own)
                    + index.get(card.id, "")
                    + footer,
                    crumb,
                    *[""] * len(note_fields()),
                ],
                guid=genanki.guid_for(f"trellis:{card.id}"),
                tags=tags,
                due=position,
            )
        else:
            note = genanki.Note(
                model=cloze,
                fields=[card_html(question) + footer, crumb, *[""] * len(note_fields())],
                guid=genanki.guid_for(f"trellis:{card.id}"),
                tags=tags,
                due=position,
            )
        deck_for(card.node).add_note(note)
        note_count += 1

    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    package = genanki.Package(list(decks.values()))
    package.media_files = sorted(str(f) for f in media.USED)
    package.write_to_file(out_path)
    return {"notes": note_count, "decks": len(decks), "path": str(out_path)}
