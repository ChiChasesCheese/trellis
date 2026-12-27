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


def test_DP_4_a_request_never_carries_more_than_a_hundred_ids():
    sizes = []

    def call(action, **params):
        sizes.append(len(params["notes"]))
        return []
    anki.notes_info(list(range(250)), call)
    assert sizes == [100, 100, 50]


def test_DP_4_the_url_is_passed_on_when_given_and_left_out_when_not():
    asked = []

    def call(*args, **params):
        asked.append(args)
        return []
    anki.cards_info([1], call, url="http://anki.test:1")
    anki.notes_info([1], call)
    list(anki.reviews_of([1], call, url="http://anki.test:1"))
    assert asked == [("cardsInfo", "http://anki.test:1"), ("notesInfo",), ("getReviewsOfCards", "http://anki.test:1")]


def test_DP_4_the_review_log_is_read_one_batch_at_a_time():
    asked = []

    def call(action, **params):
        asked.append(params["cards"])
        return {str(i): [{"id": i}] for i in params["cards"]}
    log = anki.reviews_of(list(range(150)), call)
    assert asked == []                                            # nothing is asked until somebody reads
    assert next(log) == ("0", [{"id": 0}]) and len(asked) == 1
    assert len(list(log)) == 149 and [len(a) for a in asked] == [100, 50]


def test_DP_4_positions_locked_counts_the_cards_not_yet_moved(tmp_path):
    from trellis.skeleton import load_skeleton
    from trellis.traces import ID_TAG_PREFIX

    path = tmp_path / "s.yaml"
    path.write_text("domain: demo\ntitle: Demo\nnodes:\n  - id: a\n    title: A\n", encoding="utf-8")
    skeleton = load_skeleton(path)
    total = anki.BATCH + 30
    ordered = [f"c{i}" for i in range(total)]

    def call(action, url=None, **params):
        if action == "findNotes":
            return list(range(total))
        if action == "notesInfo":
            return [{"tags": [f"{ID_TAG_PREFIX}c{n}"], "cards": [n]} for n in params["notes"]]
        if action == "cardsInfo":
            return [{"cardId": n, "type": 0, "due": 10_000 + n} for n in params["cards"]]
        done = params["actions"][0]["params"]["card"] >= anki.BATCH       # the second batch is refused
        return [["Error: native scheduling"] if done else [True] for _ in params["actions"]]
    with pytest.raises(anki.PositionsLocked) as locked:
        anki.sequence_new(skeleton, ordered, call=call)
    assert locked.value.count == 30
