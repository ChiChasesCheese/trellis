"""The quick deck's day is decided from values: no Anki, no files, and what was saved is not changed."""
import copy
from datetime import datetime

from planner.decide import quick as decide
from planner.model.quick import Card, settings

CFG = settings({"per_day": 5})
NOW = datetime(2026, 12, 1, 10, 0)


def cards(n: int = 12) -> list[Card]:
    return [Card(f"k{i}", "mc", "t1" if i % 2 else "t2", 1.0 / n, 100 + i, True, i, "4 碎片速刷", []) for i in range(n)]


def test_the_cut_is_the_days_number_in_the_order_anki_deals_them():
    plan = decide.decide(cards(), {}, NOW, CFG, {}, due=0)
    n = plan.result["per_day"]
    assert len(plan.result["first"]) == min(n, 12)
    assert plan.result["first"] == sorted(plan.result["first"], key=lambda kp: int(kp[1:]))
    assert plan.state["first"] == plan.result["first"] and plan.state["limits"] == {"2026-12-01": n}


def test_a_second_run_on_the_same_day_keeps_the_number_and_changes_nothing_saved():
    first = decide.decide(cards(), {}, NOW, CFG, {}, due=0)
    saved = {**first.state, "per_day": 7, "reason": "kept"}
    before = copy.deepcopy(saved)
    again = decide.decide(cards(), {}, NOW, CFG, saved, due=999)
    assert again.result["per_day"] == 7 and again.result["reason"] == "kept"
    assert saved == before


def test_the_run_just_before_the_day_turns_plans_the_next_day():
    late = datetime(2026, 12, 2, CFG["rollover_hour"] - 1, 30)  # the study day still is the 1st
    assert decide.target_day(late, CFG) == "2026-12-02"
    assert decide.target_day(datetime(2026, 12, 2, CFG["rollover_hour"], 30), CFG) == "2026-12-02"
    assert decide.target_day(NOW, CFG) == "2026-12-01"


def test_prerequisites_keep_only_points_of_the_deck():
    class Model:
        prereq = {"a": ["b", "x"], "c": ["x"], "y": ["a"]}

    assert decide.prerequisites(Model, {"a", "b", "c"}) == {"a": ["b"]}


def test_the_study_day_turns_at_four_in_the_morning():
    # the learner studies at 3-5 am: before four it is still yesterday, and the run at three plans the day that begins an hour later
    assert CFG["rollover_hour"] == 4
    assert decide.target_day(datetime(2026, 12, 2, 2, 59), CFG) == "2026-12-01"
    assert decide.target_day(datetime(2026, 12, 2, 3, 0), CFG) == "2026-12-02"  # the closing run
    assert decide.target_day(datetime(2026, 12, 2, 3, 59), CFG) == "2026-12-02"
    assert decide.target_day(datetime(2026, 12, 2, 4, 0), CFG) == "2026-12-02"
    assert decide.target_day(datetime(2026, 12, 2, 12, 0), CFG) == "2026-12-02"
    assert decide.target_day(datetime(2026, 12, 2, 4, 0), {**CFG, "rollover_hour": 6}) == "2026-12-01"
