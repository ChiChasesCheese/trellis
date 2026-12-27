"""The learning cards of the algorithm deck: a leaf's card teaches the pattern and comes just before the leaf's first problem."""
from __future__ import annotations

import json
from typing import Callable

from trellis.anki import cards_info, invoke, notes_info
from trellis.traces import card_id_from_tags

from ..inputs import sources as source_inputs
from ..model.backs import lc_number, plain
from .bank import HOME, LEARN_DECK, SETS, AlgorithmTree


def deal_learn(algorithm: AlgorithmTree, call: Callable = invoke) -> int:
    """Each morning the learning cards behind the day's problems move into the sub-deck 1 学习卡, which Anki deals before 2 识别题. The
    day is counted out against the deck's new-card limit: a problem costs one card, two when its leaf's learning card is still
    unseen, so learning cards and problems arrive together and never crowd each other out. A learning card stays in the
    sub-deck once moved (its old deck is kept in learn-homes.json)."""
    cfg = SETS["recog"]
    names = call("deckNames")
    if cfg.deck not in names:
        return 0
    if LEARN_DECK not in names:
        call("createDeck", deck=LEARN_DECK)
        call("setDeckConfigId", decks=[LEARN_DECK], configId=call("getDeckConfig", deck=cfg.deck)["id"])
    budget = call("getDeckConfig", deck=cfg.deck)["new"]["perDay"]
    ahead = sorted(cards_info(call("findCards", query=f'"deck:{cfg.deck}" tag:recog is:new -is:suspended'), call), key=lambda c: c["due"])
    slug_of = {num: c["slug"] for num, c in source_inputs.tree_cards(call).items()}
    learn_card_of = {s: leaf.card for leaves in algorithm.lists for leaf in leaves for s in leaf.problems}
    unseen = {}   # learning-card id -> its card, for every learning card still new
    notes = {n["noteId"]: n["tags"] for n in notes_info(call("findNotes", query='"tag:id::lct-learn-*"'), call)}
    for c in cards_info(call("findCards", query='"tag:id::lct-learn-*" is:new -is:suspended'), call):
        ident = card_id_from_tags(notes.get(c["note"], [])) or ""
        unseen[ident] = c
    waiting = {i for i, c in unseen.items() if c["deckName"] == LEARN_DECK}   # dealt earlier, not learnt yet: they come first
    used, problems, move = len(waiting), 0, []
    for c in ahead:
        slug = slug_of.get(lc_number(plain(c["fields"]["Question"]["value"], 60)))
        ident = learn_card_of.get(slug, "")
        extra = 1 if ident in unseen and ident not in waiting else 0
        if used + 1 + extra > budget:
            break
        used, problems = used + 1 + extra, problems + 1
        if extra:
            waiting.add(ident)
            move.append(unseen[ident])
    if move:
        homes_file = HOME / "learn-homes.json"
        homes = json.loads(homes_file.read_text(encoding="utf-8")) if homes_file.exists() else {}
        homes.update({str(c["cardId"]): c["deckName"] for c in move})
        homes_file.write_text(json.dumps(homes, ensure_ascii=False, indent=0), encoding="utf-8")
        call("changeDeck", cards=[c["cardId"] for c in move], deck=LEARN_DECK)
        call("sync")
    print(f"today's {budget} new cards: {problems} problems + {len(waiting)} learning cards ({len(move)} moved to {LEARN_DECK} now)")
    return 0
