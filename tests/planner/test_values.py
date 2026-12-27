"""PL-2: what a day is made of, in values. The invented deck has six cards on each of its four leaves; every number here was worked
out on paper from the rules of the planner (the comments say how) and then compared with what `decide` returns."""
import dataclasses
from datetime import datetime

import pytest

from planner.decide import reviews, today
from planner.inputs.reviews import Due, LeetCode
from planner.model.day import DEFAULTS, setting
from planner.model.decks import QUICK_PART, WEAK_PART
from tests.planner import mini
from tests.planner.test_decide import NOW, state
from trellis.plan import CardInfo
from trellis.traces import Trace


@pytest.fixture(scope="module")
def deck(tmp_path_factory):
    root = mini.make_project(tmp_path_factory.mktemp("deck"), per_leaf=6)
    inputs = mini.build(root, {})
    return root, inputs, state(root, inputs)


def day(deck, cfg, **changes):
    _, inputs, got = deck
    return today.decide(inputs, dataclasses.replace(got, **changes), cfg, NOW)


def test_PL_2_the_knobs_of_a_day_have_these_defaults():
    assert DEFAULTS == {"daily_new": 100, "question_share": 0.2, "spread": 0.5, "sessions": 5, "weak_per_day": 20, "representatives": 8}
    assert setting({"sessions": 2}, "sessions") == 2 and setting({}, "sessions") == 5


def test_PL_2_a_plain_day_deals_what_the_deep_dive_does_not_hold(deck):
    d = day(deck, {})
    # the deep dive takes the short-links question and the cache cards it needs; the plan deals the rest, a sitting per topic
    assert d.dive.title == "Short links" and d.dive.held == {c for c in d.dive.cards} | set(d.dive.reviews)
    assert not set(d.plan.picked) & d.dive.held
    assert {k: len(v) for k, v in d.stages.items()} == {"1 第 1 场 · Queues": 6, "2 第 2 场 · News feed": 6}
    assert sorted(r["id"] for r in d.gen["representatives"]) == ["q.feed", "q.url"]  # their order is a tie, and varies from run to run


@pytest.mark.parametrize("cfg, picked", [
    ({"daily_new": 10}, ["c-queue-2", "c-queue-3", "c-queue-4", "c-queue-5"]),  # 10 - int(10 * 0.2) = 8 from concepts, 2 for questions
    ({"daily_new": 10, "question_share": 0.5}, ["c-queue-2", "c-queue-3"]),
    ({"daily_new": 10, "question_share": 0}, ["c-queue-2", "c-queue-3", "c-queue-4", "c-queue-5", "c-queue-6"]),
    ({"daily_new": 2}, ["c-queue-2"]),
    ({"daily_new": 2, "question_share": 0.5}, []),
])
def test_PL_2_the_budget_and_the_question_share_cut_the_day(deck, cfg, picked):
    assert day(deck, cfg).plan.picked == picked


@pytest.mark.parametrize("cfg, picked", [
    ({"daily_new": 10, "pure_coverage": True}, ["c-queue-2", "c-queue-3", "c-queue-4"]),
    ({"daily_new": 10, "pure_coverage": True, "essence": True, "essence_points": 2}, ["c-queue"]),
    ({"daily_new": 10, "pure_coverage": True, "family_caps": {"f": {"topics": ["t.queue"], "max": 2}}}, ["c-queue-2", "c-queue-3"]),
])
def test_PL_2_pure_coverage_picks_by_exam_points(deck, cfg, picked):
    assert day(deck, cfg).plan.picked == picked


def test_PL_2_the_day_is_cut_into_as_many_sittings_as_asked_for(deck):
    assert {k: len(v) for k, v in day(deck, {"sessions": 1}).stages.items()} == {"1 第 1 场 · Queues · News feed": 12}
    assert {k: len(v) for k, v in day(deck, {"sessions": 2}).stages.items()} == {"1 第 1 场 · Queues": 6, "2 第 2 场 · News feed": 6}


def test_PL_2_a_mock_s_weak_spots_come_first_in_the_order_of_the_mock(deck):
    d = day(deck, {"weak_order": ["c-feed-3", "c-queue-2", "c-feed"], "weak_per_day": 2})
    assert d.stages[WEAK_PART] == ["c-feed-3", "c-queue-2"]
    assert d.plan.picked[:3] == ["c-feed-3", "c-queue-2", "c-queue-3"] and len(d.plan.picked) == 12  # the budget is still the day's
    assert day(deck, {"weak_order": ["c-feed-3", "c-queue-2", "c-feed"]}).stages[WEAK_PART] == ["c-feed-3", "c-queue-2", "c-feed"]


def test_PL_2_a_weak_spot_already_seen_or_not_new_is_not_a_weak_spot(deck):
    _, _, got = deck
    anki = {**got.anki, "c-queue-2": {**got.anki["c-queue-2"], "queue": 2}}  # not a new card any more
    d = day(deck, {"weak_order": ["c-feed-3", "c-queue-2", "c-feed"]}, traces={"c-feed-3": Trace(card_id="c-feed-3", reps=1)}, anki=anki)
    assert d.stages[WEAK_PART] == ["c-feed"] and d.seen == {"c-feed-3"}


def test_PL_2_a_weak_spot_the_deep_dive_holds_is_left_to_it(deck):
    d = day(deck, {"weak_order": ["c-url-2", "c-cache-2", "c-feed-2"]})
    assert d.stages[WEAK_PART] == ["c-feed-2"]


def test_PL_2_twenty_weak_spots_a_day_unless_the_config_says_otherwise(tmp_path):
    root = mini.make_project(tmp_path, per_leaf=12)
    inputs = mini.build(root, {})
    ids = [c.id for c in inputs.cards]
    got = state(root, inputs)
    d = today.decide(inputs, got, {"weak_order": ids}, NOW)
    assert len(d.stages[WEAK_PART]) == 20


def test_PL_2_the_quick_decks_missed_points_bring_their_full_cards_after_the_weak_spots(deck):
    _, inputs, _ = deck
    point = next(c.point for c in inputs.cards if c.id == "c-queue-3")
    d = day(deck, {"daily_new": 10})
    d2 = today.decide(inputs, deck[2], {"daily_new": 10}, NOW, quick={"missed": [point]})
    assert QUICK_PART not in d.stages
    assert d2.quick_deep and d2.stages[QUICK_PART] == d2.quick_deep
    assert d2.plan.picked[: len(d2.quick_deep)] == d2.quick_deep


def card(cid, difficulty):
    return CardInfo(id=cid, leaf="l", topic="t", order=1, difficulty=difficulty)


def test_PL_2_once_studied_a_card_s_own_record_is_half_of_its_difficulty():
    log = [{"ease": 1}, {"ease": 2}, {"ease": 3}, {"ease": 3}]
    cards = [card(n, 0.2) for n in "abcde"]
    traces = {
        "a": Trace(card_id="a", reps=10, lapses=1, ease=2.5),   # (1 + 1 * 0.5 + 1 * 0.3) / 10 * 2 = 0.36 -> 0.1 + 0.18
        "b": Trace(card_id="b", reps=10, lapses=1, ease=2.2),   # a weak ease adds 0.2: 0.56 -> 0.1 + 0.28
        "c": Trace(card_id="c", reps=10, lapses=1, ease=2.3),   # the line is below 2.3, not at it
        "d": Trace(card_id="d", reps=1, lapses=1, ease=2.0),    # one review say nothing yet
        "e": Trace(card_id="e", reps=2, lapses=2, ease=1.3),    # 2 / 2 * 2 = 2, kept at 1.0 -> 0.1 + 0.5
    }
    blended = {c.id: c.difficulty for c in today.blend_difficulty(cards, traces, {n: log for n in "abcde"})}
    assert blended == pytest.approx({"a": 0.28, "b": 0.38, "c": 0.28, "d": 0.2, "e": 0.6})
    assert today.blend_difficulty([card("z", 0.4)], {}, {})[0].difficulty == 0.4  # never studied: as written
    assert cards[0].difficulty == 0.2  # the cards given are not changed


def test_PL_2_a_sprint_is_rebuilt_before_it_starts_and_frozen_after(deck):
    _, inputs, got = deck
    cfg = {"sprint": {"start": "2026-12-20", "days": 2, "new_per_day": 3, "essence_points": 10}}
    saved = {"start": "2026-12-20", "plan": [{"cards": ["kept"]}]}
    p = today._main_plan(inputs, inputs.cards, got.traces, {"daily_new": 10}, 0, set())
    gen = {"representatives": []}

    def sprint(sprint_day, kept):
        return today._sprint(cfg, inputs, p, got.traces, gen, sprint_day, NOW, kept)

    assert sprint(-1, saved) == (None, None)  # no sprint running
    assert sprint(2, saved) == (saved, None)  # started: frozen as saved
    built, again = sprint(2, {**saved, "start": "2026-12-01"})  # the saved curriculum is another sprint's
    assert built is again and built["start"] == "2026-12-20" and built["plan"] != saved["plan"]
    assert sprint(0, saved)[0]["plan"] != saved["plan"]  # not yet started: made again, whatever is saved


def due(deck_name, n, interval=10, due_day=95, queue=2):
    return {"cardId": n, "deckName": deck_name, "queue": queue, "interval": interval, "due": due_day, "note": n}


def test_PL_2_the_reviews_the_plan_takes_follow_the_value_and_the_urgency():
    cards = [due("系统设计", 1, due_day=100), due("系统设计", 2, due_day=90, interval=10), due("系统设计", 3, due_day=100, queue=1),
             due("低层设计（LLD）", 4, due_day=100)]
    d = Due(cards, {1: "hi", 2: "lo", 3: "lo", 4: "x"}, today=100)
    lc = LeetCode({}, lambda ident: None)
    got = reviews.choose({"reviews": {"系统设计": 2}}, {"hi": 1.0, "lo": 0.0, "x": 0.5}, d, {}, lc, skip=set())
    # deck weights 1.0 (system design) and 0.6 (LLD); score = weight x (0.3 + value as a percentile in its deck) x urgency;
    # urgency is 1 for a card due today, 1 + min(2, 10 / 10) = 2 for one ten days late, 3 for one in its learning steps:
    # card 1: 1.0 x 1.3 x 1; card 3: 1.0 x 0.3 x 3; card 2: 1.0 x 0.3 x 2; card 4 (alone in its deck, percentile 0.5): 0.6 x 0.8 x 1
    assert [(s["card"], round(s["score"], 3)) for s in got.taken] == [(1, 1.3), (3, 0.9), (4, 0.48)]
    assert got.by_deck == {"系统设计": 2, "低层设计（LLD）": 1}  # system design is cut at the budget the config gives it
    assert got.backlog == 1  # card 2 stays in its deck


def test_PL_5_the_report_shows_the_number_of_new_cards_the_plan_deals(deck):
    from planner.report import dashboard, page
    for cfg, shown in (({}, 100), ({"daily_new": 7}, 7)):  # the table of defaults when the config is silent, else the config
        d = day(deck, cfg)
        assert dashboard.coverage_metrics(d, cfg)["daily_new"] == shown
        assert page._lead(d, cfg, {}, NOW, 0)[3]["daily_new"] == shown
