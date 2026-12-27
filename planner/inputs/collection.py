"""What Anki knows: card states, review logs, which card is which, and what day it is there. Reads only."""
from __future__ import annotations

from typing import Callable

from trellis.anki import cards_info, invoke, notes_info
from trellis.traces import Trace, card_id_from_tags


# the deck itself, and the daily decks that borrow its cards (the first two are retired: a card an earlier run left there is still read)
SYSTEM_DESIGN_DECKS = ("系统设计", "1 今日计划", "今日 100（面试轮廓）", "5 系统设计高频题")


DUE_DECKS = ("系统设计", "1 今日计划")  # the second is retired; a card left there still counts as due


def in_decks(names: list[str] | tuple[str, ...]) -> str:
    """An Anki search for any of these decks (quotes and backslashes in a name are escaped)."""
    return " OR ".join('"deck:' + name.replace("\\", "\\\\").replace('"', '\\"') + '"' for name in names)


def cards_of(query: str, call: Callable = invoke) -> list[dict]:
    """What Anki knows of every card an Anki search finds (a card deleted meanwhile comes back empty and is left out)."""
    return [c for c in cards_info(call("findCards", query=query), call) if c.get("note")]


def idents(cards: list[dict], call: Callable = invoke) -> dict[int, str]:
    """Anki card id -> the id of its card in the vault (empty when the note has none)."""
    by_note = {n["noteId"]: card_id_from_tags(n["tags"]) or ""
               for n in notes_info(sorted({c["note"] for c in cards}), call)}
    return {c["cardId"]: by_note.get(c["note"], "") for c in cards}


def read(ids: set[str], query: str, call: Callable = invoke) -> tuple[dict[str, Trace], dict[str, dict], dict[str, list]]:
    """For the cards of the vault (`ids`) found by an Anki search: their Traces, Anki's own view of each, and their review logs,
    all by vault id."""
    info = cards_info(call("findCards", query=query), call)
    tag_of = {n["noteId"]: n["tags"] for n in notes_info(sorted({c["note"] for c in info}), call)}
    reviewed = [c["cardId"] for c in info if c["reps"]]
    revs = call("getReviewsOfCards", cards=reviewed) if reviewed else {}
    traces, anki, logs = {}, {}, {}
    for c in info:
        ident = card_id_from_tags(tag_of.get(c["note"], []))
        if ident not in ids:
            continue
        log = revs.get(str(c["cardId"]), [])
        logs[ident] = log
        traces[ident] = Trace(card_id=ident, reps=c["reps"], lapses=c["lapses"], interval=max(c["interval"], 0),
                              ease=c.get("factor", 0) / 1000, type=c["type"], due=c["due"],
                              delayed=sum(1 for r in log if r["type"] == 1 and r["ease"] > 1),
                              last_review=max((r["id"] for r in log), default=0))
        anki[ident] = c
    return traces, anki, logs


def anki_today(call: Callable = invoke) -> int:
    """Today as Anki counts review due dates (days since the collection was created), read off a card due near today."""
    for k in [0] + [d for i in range(1, 60) for d in (-i, i)]:
        found = call("findCards", query=f"prop:due={k} is:review")
        if found:
            return call("cardsInfo", cards=found[:1])[0]["due"] - k
    raise RuntimeError("no review card due within 60 days of today")


def due_count(call: Callable = invoke) -> int:
    """How many cards of the system-design decks are due (or in their learning steps)."""
    return len(call("findCards", query=f"({in_decks(DUE_DECKS)}) is:due"))
