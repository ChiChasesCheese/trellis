"""PL-2: a day is decided without Anki and without writing a file. PL-4: nothing is dealt to a retired deck, whatever the config says."""
import json
import os
import urllib.request
from datetime import datetime
from pathlib import Path

import pytest

from planner.apply import decks, presets
from planner.decide import today
from planner.inputs import config
from planner.inputs.today import State
from planner.model.decks import RETIRED
from tests.planner import mini

NOW = datetime(2026, 12, 27, 12, 30)


def anki_card(ident: str, n: int) -> dict:
    return {"cardId": 1000 + n, "note": 2000 + n, "queue": 0, "due": 5000 + n, "deckName": "System Design::" + ident, "reps": 0}


def state(root: Path, inputs) -> State:
    topics = [json.loads(f.read_text()) for f in sorted((root / "kp/topics").glob("*.json"))]
    questions = [json.loads(f.read_text()) for f in sorted((root / "kp/questions").glob("*.json"))]
    anki = {c.id: anki_card(c.id, n) for n, c in enumerate(inputs.cards)}
    return State(traces={}, anki=anki, logs={}, anki_today=500, homes={}, deep_dive={"current": None, "since": None, "done": []},
                 documents=(topics, questions), saved_sprint=None, reserved=set())


def tree_of_files(root: Path) -> dict[str, tuple[bytes, int]]:
    return {str(p): (p.read_bytes(), p.stat().st_mtime_ns) for p in sorted(root.rglob("*")) if p.is_file()}


@pytest.fixture
def project(tmp_path):
    return mini.make_project(tmp_path / "project")


def test_PL_2_a_day_is_decided_with_a_client_that_fails_and_a_folder_nobody_can_write(project, monkeypatch):
    inputs, got = mini.build(project, {}), state(project, mini.build(project, {}))
    before = tree_of_files(project)

    def asked(*args, **kwargs):
        raise AssertionError("the plan asked Anki")

    monkeypatch.setattr("trellis.anki.invoke", asked)
    monkeypatch.setattr(urllib.request, "urlopen", asked)
    folders = [project, *[p for p in project.rglob("*") if p.is_dir()]]
    try:
        for folder in folders:
            os.chmod(folder, 0o555)
        day = today.decide(inputs, got, {"daily_new": 4}, NOW)
    finally:
        for folder in folders:
            os.chmod(folder, 0o755)
    assert day.plan.picked and set(day.plan.picked) <= {"c-cache", "c-feed", "c-queue", "c-url"}
    assert {i for ids in day.stages.values() for i in ids} == set(day.plan.picked)
    assert tree_of_files(project) == before


def test_PL_2_deciding_changes_nothing_it_was_given(project):
    inputs = mini.build(project, {})
    got = state(project, inputs)
    difficulty = {c.id: c.difficulty for c in inputs.cards}
    saved = json.loads(json.dumps(got.deep_dive))
    day = today.decide(inputs, got, {}, NOW)
    assert {c.id: c.difficulty for c in inputs.cards} == difficulty
    assert got.deep_dive == saved
    assert day.dive is None or day.dive.state is not got.deep_dive


def test_PL_4_the_retired_decks_are_not_dealt_whatever_the_config_says(project, tmp_path, monkeypatch):
    for name in ("HOMES", "PRESETS", "PRESET_BACKUP", "DEEP_DIVE"):
        monkeypatch.setattr(config, name, tmp_path / f"{name}.json")
    inputs = mini.build(project, {})
    got = state(project, inputs)
    plain = today.decide(inputs, got, {}, NOW)
    flagged = today.decide(inputs, got, {"plan_deck": True, "lc_deck": True, "lld_deck": True}, NOW)
    assert flagged.stages == plain.stages and flagged.plan.picked == plain.plan.picked  # the keys are ignored, not an error
    written = []

    def call(action, **params):
        if action in ("cardsInfo",):
            return [{**anki_card(c.id, n), "cardId": x} for n, c in enumerate(inputs.cards) for x in [1000 + n] if x in params["cards"]]
        if action in ("deckNames",):
            return ["System Design", "5 系统设计高频题"]
        if action == "getDeckConfig":
            return {"id": 1, "name": "x", "new": {"perDay": 20, "ints": [1, 2]}, "rev": {"perDay": 20}}
        if action == "cloneDeckConfigId":
            written.append((action, params))
            return 77
        if action in ("findCards", "findNotes"):
            return []
        if action not in ("notesInfo",):
            written.append((action, params))
        return []

    decks.send_home(set(), call)
    decks.deal_dive(flagged.dive, call)
    presets.deep_dive(call)
    presets.owned_decks({"plan_deck": True}, call)
    dealt = [params["deck"] for action, params in written if action == "changeDeck"]
    assert dealt and all(d.startswith("5 系统设计高频题") for d in dealt)  # something was dealt, and only into the deep-dive deck
    named = [d for _, params in written for v in params.values() for d in (v if isinstance(v, list) else [v]) if isinstance(d, str)]
    assert not [d for d in named if d.startswith(RETIRED)]
