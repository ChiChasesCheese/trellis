"""A sprint deck: the cards one interview needs, from whatever domain holds them, in one daily deck.

The cards stay in their own domains (the single source of truth); the deck only borrows them, in the order the prep plan ranks them
(Chi, 2026-11-13: 80/20 by how likely and how central). Plan config `company`: one entry or a list of
{"deck": "6 <company>", "plan": "<path to plan.json>", "new_per_day": 60},
and "branches": [<more plan files>] when a company's coding round is a branch of the deck.
plan.json is [{"label": "01 公司与岗位::01 业务", "ids": ["<card id>", …]}, …]: one sub-deck per entry, named as given,
so the labels' numbers set the order the preset gathers new cards in. Cards keep their
reviews here until `release`. The plan of the day leaves these cards alone: they are read (so mastery is right) but never dealt elsewhere.
"""
from __future__ import annotations

import json
from collections import defaultdict
from typing import Callable

from trellis.anki import invoke

from ..inputs import collection, config, files
from ..model.decks import in_daily
from . import saved
from .decks import write_ledger
from .presets import clone_and_assign


def sprints(cfg: dict) -> list[dict]:
    """The sprint decks of the plan config: each borrows its own cards; a card belongs to the first whose plan names it."""
    c = cfg.get("company") or []
    return c if isinstance(c, list) else [c]


def names(cfg: dict) -> list[str]:
    return [x["deck"] for x in sprints(cfg)]


def pick(cfg: dict, name: str | None = None) -> dict:
    """The sprint deck called `name`; the first one when there is no such name or none is asked for."""
    s = sprints(cfg)
    return next((x for x in s if x["deck"] == name), s[0] if s else {})


def reserved(cfg: dict, call: Callable = invoke) -> set[str]:
    """Card ids in any sprint deck now: the plan of the day does not deal them elsewhere."""
    out: set[str] = set()
    for d in names(cfg):
        out |= set(collection.idents(collection.cards_of(collection.in_decks([d]), call), call).values())
    return out - {""}


def load_plan(sprint: dict) -> list[dict]:
    """The deck's parts: its branches first (apply/branches.py), then its own plan. The first part that names a card wins, so a branch
    takes the card out of the deck's other parts."""
    return [part for path in [*sprint.get("branches", []), sprint["plan"]]
            for part in json.loads((config.ROOT / path).read_text(encoding="utf-8"))]


def deal_all(cfg: dict, call: Callable = invoke) -> int:
    """Every sprint deck, in config order."""
    rc = 0
    for d in names(cfg):
        rc |= deal(cfg, d, call)
    return rc


def deal(cfg: dict, name: str | None = None, call: Callable = invoke) -> int:
    """Move the sprint deck's plan cards in and send the cards dropped from the plan home. Safe to repeat."""
    sprint = pick(cfg, name)
    d = sprint["deck"]
    plan = load_plan(sprint)
    claimed = set()   # a card belongs to the first sprint deck whose plan names it
    for other in sprints(cfg):
        if other["deck"] == d:
            break
        claimed |= {i for part in load_plan(other) for i in part["ids"]}
    want: dict[str, str] = {}   # ident -> sub-deck, first part wins
    for part in plan:   # labels carry their own numbers and may nest ("03 AI 从零开始::01 模型是什么")
        for i in part["ids"]:
            if i not in claimed:
                want.setdefault(i, f"{d}::{part['label']}")
    keys, tagged = list(want), []
    for k in range(0, len(keys), 300):   # one OR per id: Anki's SQL caps the expression depth at 1000
        tagged += call("findNotes", query=" OR ".join(f'"tag:id::{i}"' for i in keys[k:k + 300]))
    by_ident: dict[str, list[dict]] = defaultdict(list)
    cards = collection.cards_of(f"nid:{','.join(map(str, tagged))}", call) if tagged else []
    for cid, ident in collection.idents(cards, call).items():
        by_ident[ident].append(next(x for x in cards if x["cardId"] == cid))
    missing = [i for i in want if i not in by_ident]
    home, daily_home = files.company_homes(), files.homes()
    inside = collection.cards_of(collection.in_decks([d]), call)
    keep = {x["cardId"] for xs in by_ident.values() for x in xs}
    back = defaultdict(list)
    for x in inside:   # dropped from the plan: home again
        if x["cardId"] not in keep and str(x["cardId"]) in home:
            back[home[str(x["cardId"])]].append(x["cardId"])
    moves, lent, from_daily = defaultdict(list), {}, set()
    for ident, xs in by_ident.items():
        for x in xs:
            if x["deckName"] != want[ident]:
                if not x["deckName"].startswith(d):
                    # borrowed today by a daily deck: its home is the daily deck's record, which this deck now owns
                    cid = str(x["cardId"])
                    lent[cid] = daily_home.get(cid, x["deckName"]) if in_daily(x["deckName"]) else x["deckName"]
                    if in_daily(x["deckName"]):
                        from_daily.add(cid)
                moves[want[ident]].append(x["cardId"])
    # the home of a lent card is on disk before the card moves: a failure half way never leaves a card without one
    write_ledger(config.COMPANY_HOMES, {**home, **lent})
    for h, ids in back.items():
        call("changeDeck", cards=ids, deck=h)
    for sub, ids in moves.items():
        call("changeDeck", cards=ids, deck=sub)
    sent = {str(c) for ids in back.values() for c in ids}
    write_ledger(config.COMPANY_HOMES, {k: v for k, v in {**home, **lent}.items() if k not in sent})
    write_ledger(config.HOMES, {k: v for k, v in daily_home.items() if k not in from_daily})
    _preset(d, sprint.get("new_per_day", 60), call)
    empty = sorted((x for x in call("deckNames") if x.startswith(d + "::") and not call("findCards", query=collection.in_decks([x]))),
            key=len, reverse=True)
    if empty:
        call("deleteDecks", decks=empty, cardsToo=True)
    print(f"{d}: {len(keep)} cards in {len(plan)} parts, {sum(len(v) for v in moves.values())} moved in, "
          f"{sum(len(v) for v in back.values())} sent home, {len(missing)} plan ids not in Anki")
    if missing:
        print("  missing: " + " ".join(missing[:20]) + (" …" if len(missing) > 20 else ""))
    call("sync")
    return 0


def _preset(d: str, per_day: int, call: Callable) -> None:
    deck_names = [x for x in call("deckNames") if x == d or x.startswith(d + "::")]
    clone_and_assign(call, d.split(" ", 1)[-1] + " 冲刺", "系统设计", deck_names)
    conf = call("getDeckConfig", deck=d)
    conf["new"]["perDay"], conf["rev"]["perDay"] = per_day, 9999
    conf["newGatherPriority"] = 0   # deck order: the plan's parts in turn
    call("saveDeckConfig", config=conf)


def status(cfg: dict, name: str | None = None, call: Callable = invoke) -> int:
    """Per part: cards, how many seen."""
    by = defaultdict(lambda: [0, 0])
    for x in collection.cards_of(collection.in_decks([pick(cfg, name).get("deck")]), call):
        part = x["deckName"].split("::")[1] if "::" in x["deckName"] else "-"
        by[part][0] += 1
        by[part][1] += x["reps"] > 0
    for part in sorted(by):
        print(f"{part}\t{by[part][0]} cards\t{by[part][1]} seen")
    return 0


def rename(cfg: dict, name: str | None, new: str, call: Callable = invoke) -> int:
    """Same cards, scheduling and order, a new deck name; the plan config follows."""
    old = pick(cfg, name).get("deck")
    moves = defaultdict(list)
    for x in collection.cards_of(collection.in_decks([old]), call):
        moves[new + x["deckName"][len(old):]].append(x["cardId"])
    for sub, ids in moves.items():
        call("changeDeck", cards=ids, deck=sub)
    full = config.load()
    entry = next(x for x in sprints(full) if x["deck"] == old)
    entry["deck"] = new
    saved.config_file(full)
    _preset(new, entry.get("new_per_day", 60), call)
    olds = sorted((x for x in call("deckNames") if x == old or x.startswith(old + "::")), key=len, reverse=True)
    call("deleteDecks", decks=[x for x in olds if not call("findCards", query=collection.in_decks([x]))], cardsToo=True)
    print(f"{old} -> {new}: {sum(len(v) for v in moves.values())} cards")
    call("sync")
    return 0


def release(cfg: dict, name: str | None = None, call: Callable = invoke) -> int:
    """The interview is over: every borrowed card of the sprint deck goes back to its home deck."""
    home = files.company_homes()
    back = defaultdict(list)
    for x in collection.cards_of(collection.in_decks([pick(cfg, name).get("deck")]), call):
        if str(x["cardId"]) in home:
            back[home.pop(str(x["cardId"]))].append(x["cardId"])
    for h, ids in back.items():
        call("changeDeck", cards=ids, deck=h)
    write_ledger(config.COMPANY_HOMES, home)
    print(f"sent home {sum(len(v) for v in back.values())}")
    call("sync")
    return 0
