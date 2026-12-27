"""What the planner writes to Anki and to its files, in values: the ledger of lent cards, the deep-dive deck, the presets and the caps."""
import datetime
import json

import pytest

from planner.apply import decks, presets, saved
from planner.decide.deep_dive import Dive
from planner.inputs import config
from planner.model.decks import DEEP_DECK
from tests.planner.script import Script


@pytest.fixture
def local(tmp_path, monkeypatch):
    """Every file the planner writes lives in a folder of the test."""
    for name in ("HOMES", "PRESETS", "PRESET_BACKUP", "DEEP_DIVE", "SPRINT"):
        monkeypatch.setattr(config, name, tmp_path / f"{name}.json")
    monkeypatch.setattr(config, "CAPS_BACKUP", tmp_path / "caps-{day}.json")
    return tmp_path


def ledger(name="HOMES") -> dict:
    return json.loads(getattr(config, name).read_text(encoding="utf-8"))


def dive(*items) -> Dive:
    return Dive(state={"current": "q"}, title="q", cards=[], reviews=[], coverage=0.5, gain=0.1, left=3, items=list(items))


def test_PL_5_a_card_lent_to_a_daily_deck_goes_home_unless_it_is_picked_again(local):
    config.HOMES.write_text(json.dumps({"1": "系统设计::A", "2": "系统设计::B", "3": "系统设计::C", "4": "系统设计::A"}))
    # 3 left the daily decks already
    script = Script(findCards=[1, 2, 4], cardsInfo=lambda cards: [{"cardId": c, "note": c} for c in cards])
    assert decks.send_home({2}, script) == 2
    assert sorted((p["deck"], p["cards"]) for p in script.written("changeDeck")) == [("系统设计::A", [1, 4])]
    assert ledger() == {"2": "系统设计::B"}  # 3 is forgotten without a move, 2 is still lent
    assert "5 系统设计高频题" in script.asked[0][1]["query"] and "1 今日计划" in script.asked[0][1]["query"]


def test_PL_5_with_nothing_lent_nothing_is_asked_or_written(local):
    script = Script()
    assert decks.send_home(set(), script) == 0 and script.asked == [] and script.writes == []
    assert not config.HOMES.exists()


def test_PL_5_a_deep_dive_card_is_dealt_to_its_sub_deck_and_remembers_where_it_came_from(local):
    config.HOMES.write_text(json.dumps({"9": "系统设计::Z"}))
    info = {11: {"cardId": 11, "deckName": "系统设计::A"}, 12: {"cardId": 12, "deckName": f"{DEEP_DECK}::1 q"}, 13: {"cardId": 13,
            "deckName": "系统设计::B"}}
    script = Script(cardsInfo=lambda cards: [info[c] for c in cards])
    decks.deal_dive(dive({"card": 11, "stage": "s1"}, {"card": 12, "stage": "s1"}, {"card": 13, "stage": "s2"}), script)
    assert [(p["deck"], p["cards"]) for p in script.written("changeDeck")] == [(f"{DEEP_DECK}::s1", [11, 12]), (f"{DEEP_DECK}::s2", [13])]
    assert ledger() == {"9": "系统设计::Z", "11": "系统设计::A", "13": "系统设计::B"}  # 12 already sat in a daily deck
    decks.deal_dive(None, script)  # nothing dealt, the ledger stays
    assert ledger() == {"9": "系统设计::Z", "11": "系统设计::A", "13": "系统设计::B"}


def test_PL_5_dealing_the_deep_dive_again_sends_the_cards_it_no_longer_wants_home(local, monkeypatch):
    monkeypatch.setattr(decks.built, "deck_of_ident", lambda: {"a": "系统设计::Home-a"})
    config.HOMES.write_text(json.dumps({"21": "系统设计::Old", "22": "系统设计::Keep"}))
    info = {22: {"cardId": 22, "note": 5, "deckName": f"{DEEP_DECK}::1 q"}, 23: {"cardId": 23, "note": 6, "deckName": "1 今日计划"},
            24: {"cardId": 24, "note": 7, "deckName": "系统设计::B"}}
    tags = {5: ["id::x"], 6: ["id::a"], 7: ["id::y"]}
    script = Script(findCards=[21, 22], cardsInfo=lambda cards: [info[c] for c in cards],
                    notesInfo=lambda notes: [{"noteId": n, "tags": tags[n]} for n in notes])
    n = decks.redeal_dive(dive({"card": 22, "stage": "s1"}, {"card": 23, "stage": "s1"}, {"card": 24, "stage": "s2"}), script)
    assert n == 3
    moves = [(p["deck"], p["cards"]) for p in script.written("changeDeck")]
    assert moves == [("系统设计::Old", [21]), (f"{DEEP_DECK}::s1", [22, 23]), (f"{DEEP_DECK}::s2", [24])]
    # 22 sits in the deck already (its home stays); 23 came from a daily deck, so its home is the build's deck; 24 remembers where it was
    assert ledger() == {"22": "系统设计::Keep", "23": "系统设计::Home-a", "24": "系统设计::B"}


def conf(name="p", per_day=20, **more):
    return {"id": 1, "name": name, "new": {"perDay": per_day, "ints": [1, 2]}, "rev": {"perDay": 20}, **more}


def test_PL_5_the_deep_dive_deck_gets_a_preset_that_never_limits_it(local):
    held = conf()
    script = Script(deckNames=["系统设计", DEEP_DECK, f"{DEEP_DECK}::1 q", "1 今日计划::x"],
            findCards=lambda query: [1] if "::1 q" in query else [],
                    getDeckConfig=lambda deck: held, cloneDeckConfigId=77)
    presets.deep_dive(script)
    assert script.written("deleteDecks") == [{"decks": ["1 今日计划::x"], "cardsToo": True}]  # an empty sub-deck of a daily deck
    assert script.written("setDeckConfigId") == [{"decks": [DEEP_DECK, f"{DEEP_DECK}::1 q"], "configId": 77}]
    saved_conf = script.written("saveDeckConfig")[0]["config"]
    assert (saved_conf["new"]["perDay"], saved_conf["rev"]["perDay"], saved_conf["maxTaken"]) == (9999, 9999, 300)
    assert (saved_conf["new"]["ints"], saved_conf["newGatherPriority"], saved_conf["newSortOrder"]) == ([1, 2, 0], 0, 0)
    assert ledger("PRESETS") == {"系统设计高频题每日": 77}


def test_PL_5_the_owned_decks_deal_no_new_cards_and_the_first_limit_is_kept(local):
    held = {"系统设计": conf("sd", 30), "Under the Hood": conf("uth", 0)}
    script = Script(getDeckConfig=lambda deck: held[deck])
    presets.owned_decks({}, script)
    # the other had none
    assert [(p["config"]["name"], p["config"]["new"]["perDay"]) for p in script.written("saveDeckConfig")] == [("sd", 0)]
    assert ledger("PRESET_BACKUP") == {"sd": {"deck": "系统设计", "new_per_day": 30}, "uth": {"deck": "Under the Hood", "new_per_day": 0}}
    held["系统设计"]["new"]["perDay"] = 12  # a second run keeps the first backup
    presets.owned_decks({"owned_decks": ["系统设计"]}, script)
    assert ledger("PRESET_BACKUP")["sd"]["new_per_day"] == 30


CAPS = {"total": 30, "decks": {"A": 20, "B": 10}, "open": {"C": 15}, "zero": ["D"], "zero_under": ["E"], "mix": "mixed"}


def caps_script(limits):
    configs = {d: conf(d.lower(), n, id=i) for i, (d, n) in enumerate(limits.items(), 1)}
    for i, c in enumerate(configs.values(), 1):
        c["id"] = i
    return configs, Script(deckNames=[*configs, "E::sub"], getDeckConfig=lambda deck: configs["E" if deck.startswith("E") else deck])


def test_PL_5_the_focus_decks_get_their_budget_the_open_ones_their_pace_the_idle_ones_nothing(local, capsys):
    configs, script = caps_script({"A": 5, "B": 5, "C": 5, "D": 5, "E": 5})
    assert presets.set_caps({"caps": CAPS}, apply=True, call=script) == 5
    got = {p["config"]["name"]: (p["config"]["new"]["perDay"], p["config"]["newMix"]) for p in script.written("saveDeckConfig")}
    # mix "mixed" is 0 for the focus decks; the open decks go new-first (2) unless `open_mix` says otherwise
    assert got == {"a": (20, 0), "b": (10, 0), "c": (15, 2), "d": (0, 0), "e": (0, 0)}
    assert script.written("sync") == [{}] and "5 preset(s) changed" in capsys.readouterr().out
    backup = ledger_of(local / f"caps-{datetime.date.today()}.json")
    assert backup["1"] == {"name": "a", "new": 5, "newMix": None}


def ledger_of(path):
    return json.loads(path.read_text(encoding="utf-8"))


def test_PL_5_a_dry_run_changes_nothing_and_a_run_with_nothing_to_do_does_not_sync(local, capsys):
    configs, script = caps_script({"A": 5, "B": 5, "C": 5, "D": 5, "E": 5})
    assert presets.set_caps({"caps": CAPS}, apply=False, call=script) == 5
    assert script.writes == [] and "5 preset(s) would change" in capsys.readouterr().out
    assert not list(local.glob("caps-*"))
    for c, (n, mix) in zip(configs.values(), [(20, 0), (10, 0), (15, 2), (0, 0), (0, 0)]):
        c["new"]["perDay"], c["newMix"] = n, mix
    script = Script(deckNames=[*configs, "E::sub"], getDeckConfig=lambda deck: configs["E" if deck.startswith("E") else deck])
    assert presets.set_caps({"caps": CAPS}, apply=True, call=script) == 0 and script.writes == []


def test_PL_5_a_budget_that_does_not_add_up_is_said_and_a_missing_config_does_nothing(local, capsys):
    configs, script = caps_script({"A": 5, "B": 5, "C": 5, "D": 5, "E": 5})
    presets.set_caps({"caps": {**CAPS, "total": 99}}, apply=False, call=script)
    assert "the focus decks sum to 30, not 99" in capsys.readouterr().err
    assert presets.set_caps({}, apply=True, call=script) == 0
    assert "no `caps`" in capsys.readouterr().out


def test_PL_5_a_run_leaves_tomorrows_state_where_the_next_run_reads_it(local):
    saved.deep_dive(None)
    saved.sprint(None)
    assert not config.DEEP_DIVE.exists() and not config.SPRINT.exists()
    saved.deep_dive(dive())
    saved.sprint({"start": "2026-12-20"})
    assert ledger("DEEP_DIVE") == {"current": "q"} and ledger("SPRINT") == {"start": "2026-12-20"}
