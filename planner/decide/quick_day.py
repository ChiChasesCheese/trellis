"""Read the quick deck and decide its day. Nothing is written: what has to be saved travels in the `Decision` (apply/quick.py writes it)."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Callable

from trellis.anki import invoke

from planner.decide import quick as decide
from planner.inputs import config, system_design
from planner.inputs import quick as read
from planner.model.quick import Card, settings as quick_settings


@dataclass
class Decision:
    """What the quick deck decided: for the report and the main plan, and what waits to be written. `plan` is None if nothing was."""
    cards: list[Card]
    plan: decide.QuickPlan | None
    prerequisites: dict[str, list[str]] | None = None  # to save as prereq.json; None when they were read from the saved copy

    @property
    def result(self) -> dict:
        return self.plan.result if self.plan else {}


def prerequisites(model) -> tuple[dict[str, list[str]], bool]:
    """Point -> the points to learn first, and whether it is new. Taken from the main plan's model when it is at hand, else from the saved
    copy; with neither, from a model built here."""
    saved = read.saved_prerequisites()
    if model is None and saved is not None:
        return saved, False
    if model is None:
        model = system_design.build(config.load()).exam.model
    return decide.prerequisites(model, {p["kp"] for p in read.points()}), True


def decided(call: Callable, model=None, now: datetime | None = None) -> Decision:
    """Read the deck and decide the day."""
    cfg = quick_settings(config.quick(config.load()))
    now = now or datetime.now()
    cards = read.load(call)
    prereq, fresh = prerequisites(model)
    saved = read.saved_plan()
    # asked only when the day is not decided yet
    due = 0 if saved.get("day") == decide.target_day(now, cfg) else read.due_count(cards, call)
    return Decision(cards, decide.decide(cards, prereq, now, cfg, saved, due), prereq if fresh else None)


def for_the_day(model, now: datetime, call: Callable = invoke) -> Decision:
    """The decision for the daily run: empty when the deck's source is not in this checkout, or when deciding fails (the main plan
    never fails for the quick deck's sake)."""
    if not (model and read.has_points()):
        return Decision([], None)
    try:
        return decided(call, model, now)
    except Exception as e:  # noqa: BLE001
        print(f"quick deck plan skipped: {type(e).__name__}: {e}")
        return Decision([], None)
