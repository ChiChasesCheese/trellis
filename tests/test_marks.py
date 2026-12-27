"""Marks made on the Atlas become reviews in Anki (ADR 0020). The rules, on a small collection; the server's door."""
import json
import http.client
import re
import threading

import pytest

from trellis import marks as m
from trellis.anki import AnkiConnectError
from trellis.atlas_serve import serve


class Anki:
    """Answers as the real one was seen to (2026-12-26, Anki 26.11, a scratch collection)."""

    def __init__(self, **cards):  # id -> dict(queue, type, last, today)
        self.cards = {i + 1: {"id": k.replace("__", "-"), "queue": 2, "type": 2, "last": 0, "today": False, **v} for i, (k, v) in enumerate(cards.items())}
        self.answers, self.calls, self.down = [], [], False

    def __call__(self, action, **p):
        p.pop("retries", None)
        self.calls.append(action)
        if self.down:
            raise AnkiConnectError("cannot reach AnkiConnect")
        c = self.cards
        if action in ("sync", "deckNames", "version"):
            return None
        if action == "findNotes":
            want = {t.replace("\\_", "_") for t in re.findall(r'"tag:id::([^"]+)"', p["query"])}
            return [n for n, x in c.items() if x["id"] in want]
        if action == "notesInfo":
            return [{"noteId": n, "tags": ["x::y", "id::" + c[n]["id"]], "cards": [n]} for n in p["notes"]]
        if action == "cardsInfo":
            return [{"cardId": n, "queue": c[n]["queue"], "type": c[n]["type"]} for n in p["cards"]]
        if action == "findCards":
            assert p["query"] == "rated:1"
            return [n for n, x in c.items() if x["today"]]
        if action == "getReviewsOfCards":
            return {n: [{"id": c[int(n)]["last"]}] if c[int(n)]["last"] else [] for n in p["cards"]}
        if action == "answerCards":
            (a,) = p["answers"]
            if c[a["cardId"]]["queue"] < 0:
                raise AnkiConnectError("This card cannot be answered outside the reviewer.")
            self.answers.append((c[a["cardId"]]["id"], a["ease"]))
            c[a["cardId"]].update(today=True, type=2)
            return [True]
        raise AssertionError(action)


def marks(*rows):
    return m.read_marks([{"id": i, "g": g, "at": at} for i, g, at in rows])


@pytest.fixture
def col():
    return Anki(due={}, a_b={"type": 0, "queue": 0}, done={"today": True}, later={"last": 900}, off={"queue": -1}, side={"queue": -2})


ALL = [("due", 3, 500), ("a_b", 1, 500), ("done", 3, 500), ("later", 3, 500), ("off", 3, 500), ("side", 2, 500), ("gone", 3, 500)]


def test_a_preview_says_what_would_happen_and_answers_nothing(col):
    rows = {r["id"]: r for r in m.preview(marks(*ALL), col)["rows"]}
    assert {k: r["skip"] for k, r in rows.items()} == {
        "due": None, "a_b": None, "done": "today", "later": "newer", "off": "suspended", "side": "buried", "gone": "missing"}
    assert rows["a_b"]["new"] and not rows["due"]["new"]
    assert col.answers == [] and col.calls[0] == "sync"


def test_marks_become_answers_once(col, tmp_path):
    log = tmp_path / "s/log.jsonl"
    done = m.apply(marks(*ALL), True, col, log)
    assert col.answers == [("due", 3), ("a_b", 1)]
    assert done["written"] == ["due", "a_b"] and done["sent"] and done["failed"] == []
    assert done["left"] == {"today": 1, "newer": 1, "suspended": 1, "buried": 1, "missing": 1}
    assert [r["id"] for r in json.loads(log.read_text())["rows"]] == ["due", "a_b"]
    again = m.apply(marks(*ALL), True, col, log)
    assert again["written"] == [] and len(col.answers) == 2


def test_new_cards_only_when_asked(col, tmp_path):
    done = m.apply(marks(*ALL), False, col, tmp_path / "l")
    assert done["written"] == ["due"] and done["left"]["new"] == 1


def test_one_refusal_does_not_stop_the_rest(tmp_path):
    col = Anki(one={}, two={})
    plain = col.__call__

    def call(action, **p):
        if action == "answerCards" and p["answers"][0]["cardId"] == 1:
            raise AnkiConnectError("no")
        return plain(action, **p)
    done = m.apply(marks(("one", 3, 1), ("two", 3, 1)), True, call, tmp_path / "l")
    assert (done["written"], done["failed"]) == (["two"], ["one"])


def test_written_but_not_sent_is_said(tmp_path):
    col = Anki(one={})
    plain = col.__call__

    def call(action, **p):
        if action == "sync" and col.answers:
            raise AnkiConnectError("offline")
        return plain(action, **p)
    done = m.apply(marks(("one", 3, 1)), True, call, tmp_path / "l")
    assert done["written"] == ["one"] and done["sent"] is False


@pytest.mark.parametrize("bad", [None, {}, [1], [{"id": 'x" or deck:*', "g": 3, "at": 1}], [{"id": "a", "g": 4, "at": 1}],
                                 [{"id": "a", "g": True, "at": 1}], [{"id": "a", "g": 3, "at": "1"}], [{"id": "a", "g": 3, "at": 1}] * 501])
def test_what_is_not_a_mark_is_refused(bad):
    with pytest.raises(ValueError):
        m.read_marks(bad)


def test_the_last_mark_of_a_card_counts():
    assert [(x.id, x.g) for x in marks(("a", 1, 1), ("a", 3, 9), ("a", 2, 5))] == [("a", 3)]


@pytest.fixture
def door(tmp_path):
    (tmp_path / "index.html").write_text("site")
    col, opened = Anki(due={}), []
    server = serve(tmp_path, 0, col, lambda: opened.append(1), tmp_path / "log")
    threading.Thread(target=server.serve_forever, daemon=True).start()
    port = server.server_address[1]

    def ask(method, path, body=None, **headers):
        c = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
        h = {"Host": f"127.0.0.1:{port}", "Origin": f"http://127.0.0.1:{port}", "Content-Type": "application/json", **{k.replace("_", "-"): v for k, v in headers.items()}}
        c.request(method, path, None if body is None else json.dumps(body), {k: v for k, v in h.items() if v})
        r = c.getresponse()
        return r.status, r.read()
    yield ask, col, opened
    server.shutdown()
    server.server_close()


ONE = {"marks": [{"id": "due", "g": 3, "at": 1}], "new": True}


def test_the_door_serves_the_site_and_writes_for_our_own_page(door):
    ask, col, opened = door
    assert ask("GET", "/") == (200, b"site")
    assert json.loads(ask("GET", "/api/anki")[1]) == {"bridge": 1, "anki": True}
    assert ask("POST", "/api/anki/preview", ONE)[0] == 200 and col.answers == []
    assert json.loads(ask("POST", "/api/anki/apply", ONE)[1])["written"] == ["due"]
    assert ask("POST", "/api/anki/open", {})[0] == 200 and opened
    col.down = True
    assert json.loads(ask("GET", "/api/anki")[1])["anki"] is False
    assert ask("POST", "/api/anki/preview", ONE)[0] == 503


@pytest.mark.parametrize("headers, status", [
    ({"Origin": "https://evil.example"}, 403), ({"Origin": None}, 403), ({"Origin": "null"}, 403),
    ({"Host": "evil.example"}, 403), ({"Content_Type": "text/plain"}, 400)])
def test_nobody_else_gets_through_the_door(door, headers, status):
    ask, col, opened = door
    for path in ("/api/anki/apply", "/api/anki/preview", "/api/anki/open"):
        assert ask("POST", path, ONE, **headers)[0] == status
    assert col.calls == [] and not opened
    assert ask("GET", "/api/anki", Host="evil.example")[0] == 403


def test_folders_are_not_listed_and_nothing_outside_is_served(door):
    ask, *_ = door
    assert ask("GET", "/../../etc/hosts")[0] == 404
