"""Moving cards between decks: the deep dive's cards in and out, and the ledger of whose card is lent from where.

A card moved into a daily deck is recorded with the deck it came from in sources/local/plan/homes.json and goes back there at the next
run unless it is picked again. Nothing is dealt into the retired decks (ADR 0023); cards an earlier run lent them still go home.
"""
from __future__ import annotations

import json
from collections import defaultdict
from pathlib import Path
from typing import Callable

from trellis.anki import invoke

from ..decide.deep_dive import Dive
from ..inputs import built, collection, config, files
from ..model.decks import DEEP_DECK, daily_query, in_daily


def write_ledger(path: Path, ledger: dict[str, str]) -> None:
    """Write down whose card is lent from where (card id -> its home deck). Two ledgers, one for the daily decks (config.HOMES), one for
    the sprint decks (config.COMPANY_HOMES): a card goes from the first to the second when a sprint deck takes it over."""
    path.write_text(json.dumps(ledger, ensure_ascii=False, indent=0), encoding="utf-8")


def send_home(keep: set[int], call: Callable = invoke) -> int:
    """Cards lent to a daily deck go home unless picked again today (`keep`: their Anki ids). Returns how many moved."""
    homes = files.homes()
    if not homes:
        return 0
    inside = {c["cardId"] for c in collection.cards_of(daily_query(), call)}
    back = defaultdict(list)
    for cid, deck in list(homes.items()):
        if int(cid) in keep:
            continue
        if int(cid) in inside:
            back[deck].append(int(cid))
        del homes[cid]
    for deck, ids in back.items():
        call("changeDeck", cards=ids, deck=deck)
    write_ledger(config.HOMES, homes)
    return sum(len(v) for v in back.values())


def deal_dive(dive: Dive | None, call: Callable = invoke) -> None:
    """Move today's deep-dive cards into their sub-decks of the deep-dive deck, each remembering the deck it came from."""
    items = dive.items if dive else []
    homes = files.homes()
    info = {c["cardId"]: c for c in call("cardsInfo", cards=[x["card"] for x in items])} if items else {}
    stages = {stage: [x["card"] for x in items if x["stage"] == stage and x["card"] in info]
              for stage in dict.fromkeys(x["stage"] for x in items)}
    for ids in stages.values():
        homes |= {str(i): info[i]["deckName"] for i in ids if not in_daily(info[i]["deckName"])}
    write_ledger(config.HOMES, homes)   # on disk before the cards move: a failure half way never leaves a card without a home
    for stage, ids in stages.items():
        if ids:
            call("changeDeck", cards=ids, deck=f"{DEEP_DECK}::{stage}")


def redeal_dive(dive: Dive | None, call: Callable = invoke) -> int:
    """Deal the deep-dive deck alone, again. What sits in it and is not wanted today goes home; today's cards come in, each
    remembering its home deck (the skeleton's deck for a card borrowed by another daily deck). Returns how many cards are dealt."""
    items = dive.items if dive else []
    homes = files.homes()
    want = {x["card"] for x in items}
    back = defaultdict(list)
    for cid in call("findCards", query=f'"deck:{DEEP_DECK}"'):
        if cid not in want and str(cid) in homes:
            back[homes[str(cid)]].append(cid)
    for deck, ids in back.items():
        call("changeDeck", cards=ids, deck=deck)
    info = {c["cardId"]: c for c in call("cardsInfo", cards=sorted(want))} if want else {}
    tags = {n["noteId"]: n["tags"] for n in call("notesInfo", notes=sorted({c["note"] for c in info.values()}))} if info else {}
    home_of = built.deck_of_ident()
    for cid, c in info.items():
        if c["deckName"].startswith(DEEP_DECK):
            continue
        if in_daily(c["deckName"]):
            homes[str(cid)] = home_of[next(t[4:] for t in tags[c["note"]] if t.startswith("id::"))]
        else:
            homes[str(cid)] = c["deckName"]
    write_ledger(config.HOMES, homes)   # the cards sent home still on it, the new ones added, before any card moves in
    for stage in dict.fromkeys(x["stage"] for x in items):
        call("changeDeck", cards=[x["card"] for x in items if x["stage"] == stage], deck=f"{DEEP_DECK}::{stage}")
    sent = {str(c) for ids in back.values() for c in ids}
    write_ledger(config.HOMES, {k: v for k, v in homes.items() if k not in sent})
    return len(items)
