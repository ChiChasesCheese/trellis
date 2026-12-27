"""What the quick deck's plan reads: its points, its cards in Anki with their answers, what the last plan saved."""
from __future__ import annotations

import json
from typing import Callable

from trellis.anki import invoke

from planner.inputs import config
from planner.model.quick import Card, Sight


def points() -> list[dict]:
    return json.loads((config.QUICK_SRC / "points.json").read_text(encoding="utf-8"))


def has_points() -> bool:
    return (config.QUICK_SRC / "points.json").exists()


def saved_plan() -> dict:
    """The last plan as it was written (empty before the first one)."""
    f = config.QUICK_HOME / "plan_state.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def saved_prerequisites() -> dict[str, list[str]] | None:
    f = config.QUICK_SRC / "prereq.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else None


def load(call: Callable = invoke) -> list[Card]:
    """Every quick card Anki holds, with its answers so far (a card suspended by hand is not ours to plan)."""
    by_kp = {p["kp"]: p for p in points()}
    nids = call("findNotes", query=f"tag:{config.QUICK_TAG}")
    notes = []
    for i in range(0, len(nids), 400):
        notes += call("notesInfo", notes=nids[i:i + 400])
    by_card = {}
    for n in notes:
        tag = {t.split("::")[0]: t.split("::", 1)[1] for t in n["tags"] if "::" in t and t.split("::")[0] in ("kp", "fmt")}
        if tag.get("kp") in by_kp:
            for cid in n["cards"]:
                by_card[cid] = (tag["kp"], tag.get("fmt", "qa"))
    cids = list(by_card)
    info, logs = [], {}
    for i in range(0, len(cids), 300):
        info += call("cardsInfo", cards=cids[i:i + 300])
        logs.update(call("getReviewsOfCards", cards=cids[i:i + 300]))
    out = []
    for c in info:
        if c["queue"] == -1:
            continue
        kp, fmt = by_card[c["cardId"]]
        rows = sorted((r for r in logs.get(str(c["cardId"]), []) if r["type"] != 4 and r["ease"]), key=lambda r: r["id"])
        out.append(Card(kp, fmt, by_kp[kp]["topic"], by_kp[kp]["share"], c["cardId"], c["type"] == 0, c["due"], c["deckName"],
                        [Sight(r["id"], r["ease"], r["time"] / 1000) for r in rows]))
    return out


def due_count(cards: list[Card], call: Callable = invoke) -> int:
    """Quick cards that come back within a day, new ones aside."""
    ids = set(call("findCards", query=f"tag:{config.QUICK_TAG} -is:new -is:suspended prop:due<=1"))
    return len(ids & {c.cid for c in cards})
