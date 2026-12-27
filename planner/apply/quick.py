"""The quick deck's cut and its waiting deck.

The cut is made with decks, because AnkiConnect refuses to write a new card's position: the day's cards and every card already seen
sit in the deck itself, the other unseen cards in the sub-deck WAIT, whose preset deals no new cards. Inside the day Anki deals by
import position, which already has every prerequisite before the point built on it.
"""
from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime
from typing import Callable

from trellis.anki import invoke

from planner.decide import quick as decide
from planner.inputs import config, system_design
from planner.inputs import quick as read
from planner.model.quick import Card, moves
from planner.model.quick import settings as quick_settings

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


def park(call: Callable) -> int:
    """After an import in the middle of a day: the fresh cards wait, the day's cut stays as it was dealt."""
    saved = read.saved_plan()
    if not saved:
        return plan(call, apply=True)["moved"]
    return deal(call, read.load(call), set(saved.get("first", [])))


def prerequisites(model) -> dict[str, list[str]]:
    """Point -> the points to learn first. Read from the main plan's model when it is at hand, else from the last copy.
    A model at hand also rewrites the copy: it is written on a dry run too, as it always was."""
    saved = read.saved_prerequisites()
    if model is None and saved is not None:
        return saved
    if model is None:
        model = system_design.build(config.load()).exam.model
    pre = decide.prerequisites(model, {p["kp"] for p in read.points()})
    (config.QUICK_SRC / "prereq.json").write_text(json.dumps(pre, ensure_ascii=False), encoding="utf-8")
    return pre


def decided(call: Callable, model=None, now: datetime | None = None):
    """Read the deck and decide the day. Writes nothing to Anki (the prerequisites copy aside, see `prerequisites`)."""
    cfg = quick_settings(config.quick(config.load()))
    now = now or datetime.now()
    cards = read.load(call)
    prereq = prerequisites(model)
    saved = read.saved_plan()
    # asked only when the day is not decided yet
    due = 0 if saved.get("day") == decide.target_day(now, cfg) else read.due_count(cards, call)
    return cards, decide.decide(cards, prereq, now, cfg, saved, due)


def write(call: Callable, cards: list[Card], todays: decide.QuickPlan) -> dict:
    """Deal the day's cards, set the day's number and keep the day's state and log. Returns the result with `moved`."""
    result = todays.result
    result["moved"] = deal(call, cards, set(result["first"]))
    conf = call("getDeckConfig", deck=config.QUICK_DECK)
    if conf["name"] == config.QUICK_DECK and conf["new"]["perDay"] != result["per_day"]:
        conf["new"]["perDay"] = result["per_day"]
        call("saveDeckConfig", config=conf)
    (config.QUICK_HOME / "plan_state.json").write_text(json.dumps(todays.state, ensure_ascii=False, indent=1), encoding="utf-8")
    (config.QUICK_HOME / "deepen.json").write_text(json.dumps(todays.deepen, ensure_ascii=False), encoding="utf-8")
    with (config.QUICK_HOME / "plan_log.jsonl").open("a", encoding="utf-8") as f:
        f.write(json.dumps({k: v for k, v in result.items() if k != "why"}, ensure_ascii=False) + "\n")
    return result


def plan(call: Callable, apply: bool, model=None, now: datetime | None = None) -> dict:
    """Read, decide, and (with `apply`) deal the day's cards and set the day's number."""
    cards, todays = decided(call, model, now)
    return write(call, cards, todays) if apply else todays.result


@dataclass
class Day:
    """The quick deck's decision for the daily run: what the report and the main plan need, and the writes that wait for them."""
    result: dict
    cards: list[Card]
    todays: decide.QuickPlan | None

    def write(self, call: Callable = invoke) -> None:
        """Deal it. A failure only costs the quick deck its day: the main plan goes on (as it always did)."""
        if self.todays is None:
            return
        try:
            write(call, self.cards, self.todays)
        except Exception as e:  # noqa: BLE001
            print(f"quick deck plan skipped: {type(e).__name__}: {e}")


def for_the_day(model, now: datetime, call: Callable = invoke) -> Day:
    """The decision for the daily run: empty when the deck's source is not in this checkout, or when deciding fails (the main plan
    never fails for the quick deck's sake). Nothing is written until `Day.write`, after the main plan has been decided."""
    if not (model and read.has_points()):
        return Day({}, [], None)
    try:
        cards, todays = decided(call, model, now)
    except Exception as e:  # noqa: BLE001
        print(f"quick deck plan skipped: {type(e).__name__}: {e}")
        return Day({}, [], None)
    return Day(todays.result, cards, todays)
