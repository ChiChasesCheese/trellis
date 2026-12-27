"""PL-3: what the planner takes from Anki, in values."""
import pytest

from planner.inputs import collection, today
from tests.planner.script import Script


def card(cid, note, **more):
    return {"cardId": cid, "note": note, "reps": 0, "lapses": 0, "interval": 0, "factor": 0, "type": 0, "due": 0, "queue": 0, **more}


def test_PL_3_a_card_becomes_a_trace_and_a_review_log():
    info = {1: card(1, 10, reps=3, lapses=1, interval=-5, factor=2500, type=2, due=123), 2: card(2, 11), 3: card(3, 12, reps=1)}
    tags = {10: ["id::a", "x"], 11: ["id::b"], 12: ["id::not-ours"]}
    log = [{"id": 100, "type": 1, "ease": 3}, {"id": 300, "type": 2, "ease": 3}, {"id": 200, "type": 1, "ease": 1}, {"id": 150, "type": 0,
            "ease": 4}]
    script = Script(findCards=[1, 2, 3], cardsInfo=lambda cards: [info[c] for c in cards],
                    notesInfo=lambda notes: [{"noteId": n, "tags": tags[n]} for n in notes],
                    getReviewsOfCards=lambda cards: {"1": log, "3": []})
    traces, anki, logs = collection.read({"a", "b"}, "q", script)
    a = traces["a"]
    assert (a.reps, a.lapses, a.type, a.due) == (3, 1, 2, 123)
    assert a.ease == 2.5 and a.interval == 0  # the factor is thousandths; a card in relearning has a negative interval
    # a review (type 1 = learning step passed) answered above Again: 100; not 200 (Again), not 150 (type 0), not 300 (type 2)
    assert a.delayed == 1
    assert a.last_review == 300
    assert traces["b"].ease == 0.0 and traces["b"].last_review == 0 and logs["b"] == []
    assert set(traces) == set(anki) == set(logs) == {"a", "b"}  # a card of no vault card is left out
    # only the cards that have been reviewed are asked
    assert [p["cards"] for a_, p in script.asked if a_ == "getReviewsOfCards"] == [[1, 3]]


def test_PL_3_today_is_read_off_a_card_due_near_it():
    seen = []

    def find(query):
        seen.append(query)
        return [7] if query == "prop:due=-1 is:review" else []

    script = Script(findCards=find, cardsInfo=lambda cards: [{"cardId": 7, "due": 99}])
    assert collection.anki_today(script) == 100  # the card is due on day 99, which was yesterday (-1)
    assert seen == ["prop:due=0 is:review", "prop:due=-1 is:review"]
    with pytest.raises(RuntimeError, match="no review card due within 60 days"):
        collection.anki_today(Script())


def test_PL_3_the_due_count_asks_for_the_system_design_decks_only():
    script = Script(findCards=[1, 2, 3])
    assert collection.due_count(script) == 3
    query = script.asked[0][1]["query"]
    assert query.endswith(") is:due") and '"deck:系统设计"' in query and '"deck:1 今日计划"' in query and "5 系统设计高频题" not in query


def test_PL_3_a_search_for_decks_escapes_a_name():
    assert collection.in_decks(["a", 'b"c\\']) == '"deck:a" OR "deck:b\\"c\\\\"'


def test_PL_3_a_morning_s_state_is_what_anki_says(monkeypatch):
    class Inputs:
        card_ids = {"a"}

    script = Script(findCards=lambda query: [1] if "due" not in query else [], cardsInfo=lambda cards: [card(1, 10, reps=1, due=5,
            interval=3, type=2)],
                    notesInfo=lambda notes: [{"noteId": 10, "tags": ["id::a"]}], getReviewsOfCards={"1": []})
    monkeypatch.setattr(today.files, "homes", lambda: {"9": "h"})
    monkeypatch.setattr(today.files, "deep_dive_state", lambda: {"current": None})
    monkeypatch.setattr(today.files, "exam_documents", lambda: ([], []))
    monkeypatch.setattr(today.files, "sprint", lambda: None)
    monkeypatch.setattr(today.collection, "anki_today", lambda call: 42)
    got = today.read(Inputs, ["Sprint"], {"x"}, None, reviews=False, call=script)
    assert (got.anki_today, got.homes, got.reserved, got.due, got.due_count) == (42, {"9": "h"}, {"x"}, None, 0)
    assert got.traces["a"].reps == 1
    query = script.asked[0][1]["query"]
    assert '"deck:Sprint"' in query and '"deck:5 系统设计高频题"' in query
