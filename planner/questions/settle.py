"""Answered recognition questions: the result of a question is its first answer; a missed one comes back on Anki's schedule."""
from __future__ import annotations

import datetime
import json
from typing import Callable

from trellis.anki import cards_info, invoke

from .bank import HOME, SETS, SHOWN, records


def settle(call: Callable = invoke) -> int:
    """Answered questions: the first answer is the result. The cards stay where they are and come back on Anki's schedule."""
    cfg = SETS["recog"]
    done = {r["id"] for r in records(cfg.results)}
    cards = cards_info(call("findCards", query=f'"deck:{cfg.deck}" tag:{cfg.tag} -is:new'), call)
    by_note = {q["note"]: q for q in records(cfg.questions)}
    cards = [c for c in cards if c["note"] in by_note and by_note[c["note"]]["id"] not in done]
    if not cards:
        print("nothing answered since the last settle")
        return 0
    reviews = call("getReviewsOfCards", cards=[str(c["cardId"]) for c in cards])
    with (HOME / cfg.results).open("a", encoding="utf-8") as fh:
        for c in cards:
            q = by_note.get(c["note"])
            log = sorted(reviews.get(str(c["cardId"]), []), key=lambda r: r["id"])
            if not q or not log:
                continue
            fh.write(json.dumps({"id": q["id"], "topic": q["topic"], "point": q["point"], "title": q.get("title", ""),
                    "correct": log[0]["ease"] > 1,
                                 "ease": log[0]["ease"], "date": str(datetime.date.fromtimestamp(log[0]["id"] / 1000))},
                                ensure_ascii=False) + "\n")
    call("sync")
    print(f"{len(cards)} answered")
    return 0


def score() -> int:
    """Recognised and missed per problem; the missed ones are written to recog-missed.json."""
    results = records(SETS["recog"].results)
    missed = [r for r in results if not r["correct"]]
    (HOME / "recog-missed.json").write_text(json.dumps([{"title": r["title"], "topic": r["topic"]} for r in missed],
                                                       ensure_ascii=False, indent=1), encoding="utf-8")
    recognised = len(results) - len(missed)
    print(f"{len(results)} problems answered, {recognised} recognised ({100 * recognised // max(1, len(results))}%); "
          f"{len(missed)} missed -> {SHOWN}/recog-missed.json")
    for r in missed:
        print("  ✗", r["title"])
    return 0
