"""Which quick cards today, how many, and which wait: the answers so far in, the day's cut out. No Anki, no files."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta

from planner.model.log import study_day
from planner.model.quick import Card, history, order, priorities, quota


@dataclass
class QuickPlan:
    result: dict  # what the daily report shows; `first` are the cards of the day, in the order Anki deals them
    state: dict  # what the next run reads back
    deepen: list[str]  # the points still missed, heaviest first


@dataclass
class Decision:
    """What the quick deck decided: for the report and the main plan, and what waits to be written. `plan` is None if nothing was."""
    cards: list[Card]
    plan: QuickPlan | None
    prerequisites: dict[str, list[str]] | None = None  # to save as prereq.json; None when they were read from the saved copy

    @property
    def result(self) -> dict:
        return self.plan.result if self.plan else {}


def prerequisites(model, deck_points: set[str]) -> dict[str, list[str]]:
    """Point -> the points of the deck to learn first, from the main plan's model."""
    pre = {k: [q for q in v if q in deck_points] for k, v in model.prereq.items() if k in deck_points}
    return {k: v for k, v in pre.items() if v}


def target_day(now: datetime, cfg: dict) -> str:
    """The day the plan is for: tomorrow when the scheduled run, just before the day turns, finds today finished."""
    today = study_day(int(now.timestamp() * 1000), cfg["rollover_hour"])
    closing = now.hour == (cfg["rollover_hour"] - 1) % 24
    return (datetime.strptime(today, "%Y-%m-%d") + timedelta(days=1)).strftime("%Y-%m-%d") if closing else today


def decide(cards: list[Card], prereq: dict[str, list[str]], now: datetime, cfg: dict, saved: dict, due: int) -> QuickPlan:
    """`due`: the quick cards that come back within a day (not read when the day is decided already)."""
    now_ms = int(now.timestamp() * 1000)
    pr, parts = priorities(cards, prereq, now_ms, cfg)
    seq = order(cards, pr, prereq, cfg)
    limits = dict(saved.get("limits", {}))
    day = target_day(now, cfg)
    days = {d: v for d, v in history(cards, cfg["rollover_hour"]).items() if d < day}
    current = int(saved.get("per_day", cfg["per_day"]))
    if saved.get("day") == day:  # decided already for this day: a second run must not compound it
        n, reason = current, saved.get("reason", "")
    else:
        n, reason = quota(days, limits, current, due, len(seq), cfg)
    limits[day] = n
    deepen = sorted(parts["miss"], key=lambda k: -parts["miss"][k] * next(c.weight for c in cards if c.kp == k))
    result = {"at": now.isoformat(timespec="minutes"), "day": day, "per_day": n, "reason": reason, "unseen": len(seq),
              "seen": parts["n"], "level": round(parts["level"], 3), "tilt": round(parts["tilt"], 2),
              "recent": None if parts["recent"] is None else round(parts["recent"], 3),
              "format": {k: round(v, 3) for k, v in parts["format"].items()},
              "topic": {k: round(v, 3) for k, v in sorted(parts["topic"].items(), key=lambda kv: kv[1])},
              "missed": deepen, "first": [c.kp for c in sorted(seq[:n], key=lambda c: c.due)],
              "why": {c.kp: parts["why"][c.kp] for c in seq[:n]}}
    state = {"day": day, "per_day": n, "reason": reason, "first": result["first"], "limits": dict(sorted(limits.items())[-60:])}
    return QuickPlan(result, state, deepen)
