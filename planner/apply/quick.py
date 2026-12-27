"""The quick deck's cut and its waiting deck.

The cut is made with decks, because AnkiConnect refuses to write a new card's position: the day's cards and every card already seen
sit in the deck itself, the other unseen cards in the sub-deck WAIT, whose preset deals no new cards. Inside the day Anki deals by
import position, which already has every prerequisite before the point built on it.
"""
from __future__ import annotations

import json
from typing import Callable

from planner.decide.quick_day import Decision
from planner.inputs import config
from planner.inputs import quick as read
from planner.model.quick import Card, moves

WAIT = f"{config.QUICK_DECK}::后备"  # unseen cards outside today's cut


def waiting_deck(call: Callable) -> None:
    """The sub-deck for the cards not dealt yet, on a preset of its own that gives no new cards."""
    if WAIT not in call("deckNames"):
        call("createDeck", deck=WAIT)
    conf = call("getDeckConfig", deck=WAIT)
    if conf["name"] != f"{config.QUICK_PRESET}::后备":  # the preset kept the deck's old name
        cid = call("cloneDeckConfigId", name=f"{config.QUICK_PRESET}::后备", cloneFrom=call("getDeckConfig", deck=config.QUICK_DECK)["id"])
        if not cid:
            raise RuntimeError(f"could not create preset {WAIT}")
        call("setDeckConfigId", decks=[WAIT], configId=cid)
        conf = call("getDeckConfig", deck=WAIT)
    if conf["new"]["perDay"] != 0:
        conf["new"]["perDay"] = 0
        call("saveDeckConfig", config=conf)


def deal(call: Callable, cards: list[Card], today: set[str]) -> int:
    waiting_deck(call)
    title = {p["topic"]: p["topic_title"] for p in read.points()}
    todo = moves(cards, today, config.QUICK_DECK, WAIT, title)
    for deck, ids in todo.items():
        call("changeDeck", cards=ids, deck=deck)
    # the topic sub-decks share the deck's preset, which takes new cards by position across them: the planned order holds
    conf = call("getDeckConfig", deck=config.QUICK_DECK)
    subs = [d for d in call("deckNames") if d.startswith(config.QUICK_DECK + "::") and not d.startswith(WAIT)]
    if subs:
        call("setDeckConfigId", decks=subs, configId=conf["id"])
    if conf.get("newGatherPriority") != 1:  # 1: lowest position first, across sub-decks
        conf["newGatherPriority"] = 1
        call("saveDeckConfig", config=conf)
    empty = sorted((d for d in subs if not call("findCards", query=f'"deck:{d}"')), key=len, reverse=True)
    if empty:
        call("deleteDecks", decks=empty, cardsToo=True)
    return sum(len(ids) for ids in todo.values())


def park(call: Callable, saved: dict) -> int:
    """After an import in the middle of a day: the fresh cards wait, the day's cut stays as it was dealt."""
    return deal(call, read.load(call), set(saved.get("first", [])))


def write(call: Callable, decision: Decision) -> dict:
    """Deal the day's cards, set the day's number and keep the day's state, log and prerequisites. Returns the result with `moved`."""
    todays = decision.plan
    result = todays.result
    result["moved"] = deal(call, decision.cards, set(result["first"]))
    conf = call("getDeckConfig", deck=config.QUICK_DECK)
    if conf["name"] == config.QUICK_DECK and conf["new"]["perDay"] != result["per_day"]:
        conf["new"]["perDay"] = result["per_day"]
        call("saveDeckConfig", config=conf)
    if decision.prerequisites is not None:
        (config.QUICK_SRC / "prereq.json").write_text(json.dumps(decision.prerequisites, ensure_ascii=False), encoding="utf-8")
    (config.QUICK_HOME / "plan_state.json").write_text(json.dumps(todays.state, ensure_ascii=False, indent=1), encoding="utf-8")
    (config.QUICK_HOME / "deepen.json").write_text(json.dumps(todays.deepen, ensure_ascii=False), encoding="utf-8")
    with (config.QUICK_HOME / "plan_log.jsonl").open("a", encoding="utf-8") as f:
        f.write(json.dumps({k: v for k, v in result.items() if k != "why"}, ensure_ascii=False) + "\n")
    return result


def write_day(call: Callable, decision: Decision) -> None:
    """The daily run's write. A failure only costs the quick deck its day: the main plan goes on (as it always did)."""
    if decision.plan is None:
        return
    try:
        write(call, decision)
    except Exception as e:  # noqa: BLE001
        print(f"quick deck plan skipped: {type(e).__name__}: {e}")
