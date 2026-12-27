"""PL-6: the quick deck is decided with the rest of the day and written after it."""
import json
from datetime import datetime

import pytest

from planner.apply import quick
from planner import quick_day
from planner.decide.quick import Decision
from planner.inputs import config
from planner.inputs import quick as read
from planner.model.quick import Card
from tests.planner.script import Script

NOW = datetime(2026, 12, 1, 10, 0)


def cards(n=40):
    return [Card(f"k{i}", "mc", "t1" if i % 2 else "t2", 1.0 / n, 100 + i, True, i, "4 碎片速刷", []) for i in range(n)]


class Model:
    prereq = {"k1": ["k0"]}


@pytest.fixture
def deck(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "QUICK_HOME", tmp_path / "home")
    monkeypatch.setattr(config, "QUICK_SRC", tmp_path / "src")
    (tmp_path / "home").mkdir()
    (tmp_path / "src").mkdir()
    monkeypatch.setattr(config, "CONFIG", tmp_path / "config.json")
    (tmp_path / "config.json").write_text(json.dumps({"quick": {"per_day": 5}}))
    monkeypatch.setattr(read, "has_points", lambda: True)
    monkeypatch.setattr(read, "load", lambda call: cards())
    monkeypatch.setattr(read, "points", lambda: [{"kp": f"k{i}", "topic": "t1", "topic_title": "One", "title": f"p{i}"} for i in range(40)])
    monkeypatch.setattr(read, "saved_plan", lambda: {})
    monkeypatch.setattr(read, "saved_prerequisites", lambda: None)
    monkeypatch.setattr(read, "due_count", lambda cards, call: 0)
    conf = {"id": 3, "name": config.QUICK_DECK, "new": {"perDay": 1}}
    return tmp_path, Script(getDeckConfig=lambda deck: conf, deckNames=[config.QUICK_DECK], cloneDeckConfigId=9)


def test_PL_6_deciding_the_quick_deck_writes_nothing_to_anki_and_nothing_in_its_home(deck):
    home, script = deck
    day = quick_day.for_the_day(Model, NOW, script)
    assert day.result["per_day"] and day.result["first"] and "moved" not in day.result
    assert script.writes == [] and list((home / "home").iterdir()) == [] and list((home / "src").iterdir()) == []


def test_PL_6_writing_the_quick_deck_deals_the_cut_sets_the_number_and_keeps_the_day(deck):
    home, script = deck
    day = quick_day.for_the_day(Model, NOW, script)
    quick.write(script, day)
    result = day.result
    cut = set(result["first"])
    # the cut stays in the deck (cards of a topic with a title in its sub-deck), every other unseen card waits
    waiting = [100 + i for i in range(40) if f"k{i}" not in cut]
    named = [100 + i for i in range(1, 40, 2) if f"k{i}" in cut]
    assert {p["deck"]: p["cards"] for p in script.written("changeDeck")} == {quick.WAIT: waiting, f"{config.QUICK_DECK}::One": named}
    assert 0 < len(cut) < 40 and result["moved"] == len(waiting) + len(named)
    assert script.written("saveDeckConfig")[-1]["config"]["new"]["perDay"] == result["per_day"]
    state = json.loads((home / "home/plan_state.json").read_text())
    assert state["first"] == result["first"] and (home / "home/deepen.json").exists()
    log = (home / "home/plan_log.jsonl").read_text().splitlines()
    assert len(log) == 1 and json.loads(log[0])["per_day"] == result["per_day"] and "why" not in json.loads(log[0])


def test_PL_6_a_deck_without_points_or_a_failing_plan_costs_the_quick_deck_its_day_and_no_more(deck, monkeypatch, capsys):
    home, script = deck
    monkeypatch.setattr(read, "has_points", lambda: False)
    assert quick_day.for_the_day(Model, NOW, script).result == {}
    assert quick_day.for_the_day(None, NOW, script).result == {}
    monkeypatch.setattr(read, "has_points", lambda: True)
    monkeypatch.setattr(read, "load", lambda call: 1 / 0)
    assert quick_day.for_the_day(Model, NOW, script).result == {} and "quick deck plan skipped: ZeroDivisionError" in capsys.readouterr().out
    quick.write_day(script, Decision([], None))  # nothing decided, nothing written
    assert script.writes == []


def test_the_cut_sets_the_presets_limits_and_deletes_the_sub_decks_left_empty(deck):
    _, script = deck
    confs = {config.QUICK_DECK: {"id": 3, "name": config.QUICK_DECK, "new": {"perDay": 1}, "newGatherPriority": 0},
             quick.WAIT: {"id": 4, "name": f"{config.QUICK_PRESET}::后备", "new": {"perDay": 20}}}
    script.answers.update(getDeckConfig=lambda deck: confs[deck], findCards=lambda query: [] if "Empty" in query else [1],
                          deckNames=[config.QUICK_DECK, quick.WAIT, f"{config.QUICK_DECK}::One", f"{config.QUICK_DECK}::Empty"])
    assert quick.deal(script, cards(4), {"k1"}) == 4
    assert [c["config"]["new"]["perDay"] for c in script.written("saveDeckConfig") if c["config"]["id"] == 4] == [0]  # the waiting deck deals none
    assert confs[config.QUICK_DECK]["newGatherPriority"] == 1  # the lowest position first, across the topic sub-decks
    assert script.written("setDeckConfigId") == [{"decks": [f"{config.QUICK_DECK}::One", f"{config.QUICK_DECK}::Empty"], "configId": 3}]
    assert script.written("deleteDecks") == [{"decks": [f"{config.QUICK_DECK}::Empty"], "cardsToo": True}]
