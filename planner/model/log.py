"""Days, streaks and per-day counts out of a review log. One rollover hour for all: a study day starts at 4 am, as Anki's does."""
from __future__ import annotations

from collections import defaultdict
from datetime import date, datetime, timedelta

ROLLOVER_HOUR = 4
DAY_MS = 86_400_000


def study_date(at_ms: int, rollover: int = ROLLOVER_HOUR) -> date:
    """The study day a moment (ms since the epoch) belongs to."""
    return (datetime.fromtimestamp(at_ms / 1000) - timedelta(hours=rollover)).date()


def study_day(at_ms: int, rollover: int = ROLLOVER_HOUR) -> str:
    return study_date(at_ms, rollover).isoformat()


def activity(logs: dict, now_ms: int, days: int) -> dict:
    since = now_ms - days * DAY_MS
    rows = [(cid, r) for cid, log in logs.items() for r in log if r["id"] >= since]
    first = {cid: min(r["id"] for r in log) for cid, log in logs.items() if log}
    return {"reviews": len(rows), "again": sum(1 for _, r in rows if r["ease"] == 1),
            "new": sum(1 for cid, t in first.items() if t >= since), "minutes": round(sum(r.get("time", 0) for _, r in rows) / 60000),
            "again_cards": sorted({cid for cid, r in rows if r["ease"] == 1})}


def streak(logs: dict, now: datetime) -> int:
    """How many study days in a row, ending today or yesterday, have a review."""
    days = {study_date(r["id"]) for log in logs.values() for r in log}
    d, n = (now - timedelta(hours=ROLLOVER_HOUR)).date(), 0
    if d not in days:
        d -= timedelta(days=1)
    while d in days:
        n += 1
        d -= timedelta(days=1)
    return n


def per_day(logs: dict, now: datetime, days: int = 30) -> list[dict]:
    """Reviews, forgets and new cards per study day, straight from the review log."""
    rows = defaultdict(lambda: {"reviews": 0, "again": 0, "new": 0})
    for log in logs.values():
        for i, r in enumerate(sorted(log, key=lambda r: r["id"])):
            d = study_day(r["id"])
            rows[d]["reviews"] += 1
            rows[d]["again"] += r["ease"] == 1
            rows[d]["new"] += i == 0
    start = (now - timedelta(days=days)).strftime("%Y-%m-%d")
    return [{"date": d, **v} for d, v in sorted(rows.items()) if d >= start]
