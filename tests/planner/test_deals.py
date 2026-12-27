"""The decks that borrow cards: a sprint deck (`sprint_decks.deal`), the quick deck's cut (`apply.quick.deal`), the deep dive's deal.
A small Anki on a dict stands in for the real one; every card has a deck, a note and a vault id."""
import json
import re

import pytest

from planner.apply import decks, quick, sprint_decks
from planner.inputs import config
from planner.decide.deep_dive import Dive
from tests.planner.script import Script

DAILY = "5 系统设计高频题::s1"


class Anki:
    """cards: card id -> deck. The note of card N is N (note 10N for the vault id `iN`)."""

    def __init__(self, cards: dict[int, str], empty_decks=(), fail_at_change=0):
        self.deck, self.empty, self.fail_at, self.changes = dict(cards), list(empty_decks), fail_at_change, []
        self.conf = {"id": 7, "name": "x", "new": {"perDay": 5}, "rev": {"perDay": 5}, "newGatherPriority": 2}

    def decks(self):
        return sorted({*self.deck.values(), *self.empty})

    def inside(self, name):
        return [c for c, d in self.deck.items() if d == name or d.startswith(name + "::")]

    def find_cards(self, query):
        if query.startswith("nid:"):
            return [c for c in self.deck if str(c * 10) in query[4:].split(",")]
        return sorted({c for name in re.findall(r'"deck:(.*?)"', query) for c in self.inside(name)})

    def change(self, cards, deck):
        self.changes.append((deck, list(cards)))
        if len(self.changes) == self.fail_at:
            raise RuntimeError("Anki went away")
        for c in cards:
            self.deck[c] = deck

    def delete(self, decks, cardsToo):
        assert cardsToo
        self.empty = [d for d in self.empty if d not in decks]

    def script(self):
        return Script(
            deckNames=self.decks, findCards=lambda query: self.find_cards(query),
            findNotes=lambda query: [int(i) * 10 for i in re.findall(r"tag:id::i(\d+)", query) if int(i) in self.deck],
            cardsInfo=lambda cards: [{"cardId": c, "note": c * 10, "deckName": self.deck[c], "reps": 0} for c in cards],
            notesInfo=lambda notes: [{"noteId": n, "tags": [f"id::i{n // 10}"]} for n in notes],
            changeDeck=self.change, deleteDecks=self.delete, getDeckConfig=lambda deck: self.conf, cloneDeckConfigId=9)


@pytest.fixture
def folder(tmp_path, monkeypatch):
    for name, value in {"ROOT": tmp_path, "HOMES": tmp_path / "homes.json", "COMPANY_HOMES": tmp_path / "company_homes.json",
                        "PRESETS": tmp_path / "presets.json"}.items():
        monkeypatch.setattr(config, name, value)
    (tmp_path / "first.json").write_text(json.dumps([{"label": "01 Early", "ids": ["i1"]}]))
    (tmp_path / "second.json").write_text(json.dumps([{"label": "01 A", "ids": ["i1", "i2", "i3"]}, {"label": "02 B", "ids": ["i4", "i9"]}]))
    (tmp_path / "third.json").write_text(json.dumps([{"label": "01 C", "ids": ["i3"]}]))  # a later deck does not claim from an earlier one
    config.HOMES.write_text(json.dumps({"2": "Home2", "8": "Home8"}))
    config.COMPANY_HOMES.write_text(json.dumps({"5": "Home5"}))
    return {"company": [{"deck": "6 First", "plan": "first.json"}, {"deck": "7 Second", "plan": "second.json", "new_per_day": 40},
                        {"deck": "8 Third", "plan": "third.json"}]}


def second_deck():
    # c1: claimed by the first sprint deck. c2: borrowed today by a daily deck. c3: in its own domain. c4: already in place.
    # c5: dropped from the plan, home Home5. c6: dropped too, but no ledger names a home for it: it stays
    return Anki({1: "Domain1", 2: DAILY, 3: "Domain3", 4: "7 Second::02 B", 5: "7 Second::03 Old", 6: "7 Second::03 Old"},
                empty_decks=["7 Second::09 Never used"])


def test_a_sprint_deck_takes_the_cards_of_its_plan_but_not_those_of_an_earlier_sprint_deck(folder):
    anki = second_deck()
    assert sprint_decks.deal(folder, "7 Second", anki.script()) == 0
    assert anki.deck[1] == "Domain1"
    assert (anki.deck[2], anki.deck[3], anki.deck[4]) == ("7 Second::01 A", "7 Second::01 A", "7 Second::02 B")


def test_a_card_dropped_from_the_plan_goes_home_and_a_card_borrowed_from_a_daily_deck_keeps_that_deck_s_home(folder):
    anki = second_deck()
    sprint_decks.deal(folder, "7 Second", anki.script())
    assert anki.deck[5] == "Home5" and anki.deck[6] == "7 Second::03 Old"
    # c2: its home is the daily ledger's ("Home2"), and the daily ledger lets go of it; c3 came from its own domain
    assert json.loads(config.COMPANY_HOMES.read_text()) == {"2": "Home2", "3": "Domain3"}
    assert json.loads(config.HOMES.read_text()) == {"8": "Home8"}


def test_a_sprint_deck_deletes_its_empty_sub_decks_and_sets_its_limits(folder):
    anki = second_deck()
    script = anki.script()
    sprint_decks.deal(folder, "7 Second", script)
    assert [p["decks"] for p in script.written("deleteDecks")] == [["7 Second::09 Never used"]]
    assert "7 Second::09 Never used" not in anki.decks() and "7 Second::03 Old" in anki.decks()
    assert anki.conf["new"]["perDay"] == 40 and anki.conf["rev"]["perDay"] == 9999 and anki.conf["newGatherPriority"] == 0


def test_a_failure_in_the_middle_of_a_deal_never_leaves_a_card_without_a_home(folder):
    anki = second_deck()
    anki.fail_at = 2   # c5 goes home (the first changeDeck), then the cards move in: that one fails
    with pytest.raises(RuntimeError):
        sprint_decks.deal(folder, "7 Second", anki.script())
    on_disk = json.loads(config.COMPANY_HOMES.read_text())
    assert on_disk["2"] == "Home2" and on_disk["3"] == "Domain3"


def dive(*cards_by_stage):
    items = [{"card": c, "stage": stage} for stage, cs in cards_by_stage for c in cs]
    return Dive(state={}, title="", cards=[], reviews=[], coverage=0, gain=0, left=0, items=items)


@pytest.mark.parametrize("again", [False, True])
def test_a_failure_while_dealing_the_deep_dive_never_leaves_a_card_without_a_home(folder, monkeypatch, again):
    anki = Anki({1: "Domain1", 2: "Domain2", 3: "1 今日计划::old"})
    anki.fail_at = 2   # the second stage fails
    monkeypatch.setattr(decks.built, "deck_of_ident", lambda: {"i3": "Domain3"})
    config.HOMES.write_text("{}")
    today = dive(("a", [1]), ("b", [2, 3]))
    deal = decks.redeal_dive if again else decks.deal_dive
    with pytest.raises(RuntimeError):
        deal(today, anki.script())
    # card 3 sits in another daily deck: a deal leaves its home to that deck's ledger entry, a re-deal records the skeleton's own deck
    assert json.loads(config.HOMES.read_text()) == {"1": "Domain1", "2": "Domain2", **({"3": "Domain3"} if again else {})}


def test_the_ids_of_a_plan_are_asked_for_in_batches_of_at_most_300(folder):
    (config.ROOT / "second.json").write_text(json.dumps([{"label": "01 A", "ids": [f"i{n}" for n in range(1000, 1301)]}]))
    script = Anki({}).script()
    sprint_decks.deal(folder, "7 Second", script)
    asked = [q["query"].count(" OR ") + 1 for a, q in script.asked if a == "findNotes"]
    assert asked == [300, 1]
