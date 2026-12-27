"""The one AnkiConnect client, trellis/anki.py."""
import io
import json

import pytest

from trellis import anki


@pytest.fixture
def answers(monkeypatch):
    """Queue what AnkiConnect answers; returns what it was asked."""
    asked: list[dict] = []
    queue: list[dict] = []

    def urlopen(request, timeout):
        asked.append(json.loads(request.data))
        return io.BytesIO(json.dumps(queue.pop(0)).encode())
    monkeypatch.setattr(anki.urllib.request, "urlopen", urlopen)
    monkeypatch.setattr(anki.time, "sleep", lambda seconds: None)
    return queue, asked


def test_DP_3_it_waits_while_a_sync_is_running(answers):
    queue, asked = answers
    queue += [{"result": None, "error": "Collection lifecycle operation is active."},
              {"result": None, "error": "A collection operation is active"}, {"result": ["A"], "error": None}]
    assert anki.invoke("deckNames") == ["A"]
    assert len(asked) == 3


def test_DP_3_a_refusal_names_the_action_and_is_not_asked_again(answers):
    queue, asked = answers
    queue.append({"result": None, "error": "deck was not found"})
    with pytest.raises(anki.AnkiConnectError, match="changeDeck: deck was not found"):
        anki.invoke("changeDeck", cards=[1], deck="nowhere")
    assert len(asked) == 1


@pytest.mark.parametrize("ask, action, key", [(anki.cards_info, "cardsInfo", "cards"), (anki.notes_info, "notesInfo", "notes")])
def test_DP_4_more_than_one_batch_comes_back_whole_and_in_order(ask, action, key):
    sizes = []

    def call(asked, **params):
        assert asked == action
        sizes.append(len(params[key]))
        return [{"id": i} for i in params[key]]
    ids = list(range(2 * anki.BATCH + 7, 0, -1))
    assert [row["id"] for row in ask(ids, call)] == ids
    assert sizes == [anki.BATCH, anki.BATCH, 7]
    assert ask([], call) == [] and len(sizes) == 3
