from types import SimpleNamespace

import pytest

from trellis.cards import load_cards
from trellis.snapshot import card_traces, due_card_ids, FROM_SET
from trellis.traces import Trace


def card(path, cid, extra=""):
    path.write_text(f"---\nid: {cid}\nnode: a.b\n{extra}---\n## Q\nq?\n## A\na\n", encoding="utf-8")


def test_replaces_parses_and_live_replaced_id_is_an_error(tmp_path):
    card(tmp_path / "new.md", "new-card", "replaces: [old-card]\n")
    cards, errors = load_cards(tmp_path)
    assert errors == [] and cards[0].replaces == ["old-card"]
    card(tmp_path / "old.md", "old-card")
    _, errors = load_cards(tmp_path)
    assert len(errors) == 1 and "still a live card" in errors[0]


def test_bad_replaces_value(tmp_path):
    card(tmp_path / "new.md", "new-card", "replaces: old-card\n")
    assert "replaces must be a list" in load_cards(tmp_path)[1][0]


def test_replacement_inherits_reviews_and_merges():
    new = SimpleNamespace(id="new-card", replaces=["old-card", "older-card"])
    own = {"old-card": Trace("old-card", reps=3, lapses=1, interval=20),
           "older-card": Trace("older-card", reps=2, lapses=0, interval=5)}
    out = card_traces([new], own, {})
    assert (out["new-card"].reps, out["new-card"].lapses, out["new-card"].interval) == (5, 1, 5)
    # a derived note built on the old card counts too
    out = card_traces([new], {}, {FROM_SET: {"old-card": Trace("old-card", reps=4, interval=9)}})
    assert out["new-card"].reps == 4
    # its own reviews merge with the inherited ones
    own = {"new-card": Trace("new-card", reps=1, interval=2), "old-card": Trace("old-card", reps=3, interval=20)}
    assert card_traces([new], own, {})["new-card"].reps == 4


def test_unreviewed_old_card_gives_nothing_and_due_follows():
    new = SimpleNamespace(id="new-card", replaces=["old-card"])
    assert "new-card" not in card_traces([new], {"old-card": Trace("old-card", reps=0)}, {})
    assert due_card_ids([new], {"old-card"}) == {"new-card"}


def test_from_tag_counts_a_derived_note_with_several_sources():
    from trellis.snapshot import from_ids, _traces

    assert from_ids(["quick", "from::a-one", "from::a-two", "kp::x"]) == ["a-one", "a-two"]

    def call(action, url=None, **p):
        if action == "findNotes":
            return [1]
        if action == "notesInfo":
            return [{"noteId": 1, "tags": ["from::a-one", "from::a-two"], "cards": [10]}]
        return [{"cardId": 10, "reps": 2, "lapses": 0, "interval": 7, "factor": 2500, "type": 2, "due": 0, "mod": 1}]

    traces, _, _ = _traces(call, "u", "tag:from::*", from_ids)
    assert set(traces) == {"a-one", "a-two"} and traces["a-two"].reps == 2
