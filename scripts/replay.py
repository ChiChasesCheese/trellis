"""Run one of the repo's scripts for real, except that it cannot change anything outside the checkout.

    uv run --with freezegun python scripts/replay.py record <tape.sqlite> <log.jsonl> scripts/study_plan.py daily
    uv run --with freezegun python scripts/replay.py replay <tape.sqlite> <log.jsonl> scripts/study_plan.py daily

How a refactor of the planner is proved: record the old code once, replay the old and the new code, compare the two logs and
the files each run wrote. What the script asks Anki comes from the tape (`record` puts the live answer there first; only
questions reach Anki, never a change). Every change it wants to make in Anki, every other program it starts and every web
page it opens goes to the log instead. The clock stands still at --at. Other scripts of the repo that it starts run the same
way, each with its own log. Works in the checkout you are in, so use a copy: the script's own files are written.

A tape holds the text of real cards: keep it out of the repository.
"""
from __future__ import annotations

import argparse
import io
import json
import os
import runpy
import sqlite3
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from trellis.anki import DEFAULT_URL  # noqa: E402

ASKS = {  # everything else changes the collection
    "areDue", "areSuspended", "cardReviews", "cardsInfo", "cardsToNotes", "deckNames", "deckNamesAndIds", "findCards", "findNotes",
    "getCollectionStatsHTML", "getDeckConfig", "getDeckStats", "getDecks", "getEaseFactors", "getIntervals", "getLatestReviewID",
    "getMediaDirPath", "getMediaFilesNames", "getNumCardsReviewedByDay", "getNumCardsReviewedToday", "getReviewsOfCards", "getTags",
    "modelFieldNames", "modelNames", "modelNamesAndIds", "modelStyling", "modelTemplates", "notesInfo", "retrieveMediaFile", "version",
}
PER_ID = {"cardsInfo": "cards", "notesInfo": "notes", "getReviewsOfCards": "cards"}  # kept one by one: batches may be cut anew
PRETEND = {"cloneDeckConfigId": 990001, "createDeck": 990002, "addNote": 990003, "importPackage": True, "setDeckConfigId": True,
           "saveDeckConfig": True, "suspend": True, "unsuspend": True}
GIT_ASKS = {"cat-file", "check-ignore", "config", "diff", "log", "ls-files", "ls-tree", "merge-base", "rev-list", "rev-parse", "show", "status"}
BATCH = 500


class NotOnTape(RuntimeError):
    """The code asked Anki something the recording never asked."""


class Tape:
    def __init__(self, path: str, live=None):
        self.live = live  # asks the real Anki; None in a replay
        self.db = sqlite3.connect(path)
        self.db.execute("create table if not exists answers(question text primary key, answer text)")

    def ask(self, action: str, params: dict):
        if action in PER_ID and set(params) == {PER_ID[action]}:
            return self._each(action, params[PER_ID[action]])
        question = json.dumps([action, params], sort_keys=True, ensure_ascii=False)
        hit = self.db.execute("select answer from answers where question = ?", (question,)).fetchone()
        if hit:
            return json.loads(hit[0])
        return self._keep({question: self._live(action, params)})[question]

    def _each(self, action: str, ids: list[int]):
        have: dict[str, object] = {}
        keys = {i: f"{action}:{i}" for i in ids}
        for part in _batches(list(keys.values())):
            marks = ",".join("?" * len(part))
            have |= {k: json.loads(v) for k, v in self.db.execute(f"select * from answers where question in ({marks})", part)}
        for part in _batches([i for i, k in keys.items() if k not in have]):
            answer = self._live(action, {PER_ID[action]: part})
            by_id = {i: answer.get(str(i), []) for i in part} if isinstance(answer, dict) else dict(zip(part, answer, strict=True))
            have |= self._keep({keys[i]: a for i, a in by_id.items()})
        return {str(i): have[keys[i]] for i in ids} if action == "getReviewsOfCards" else [have[keys[i]] for i in ids]

    def _live(self, action: str, params: dict):
        if self.live is None:
            raise NotOnTape(f"{action} {json.dumps(params, ensure_ascii=False)[:200]}")
        return self.live(action, params)

    def _keep(self, answers: dict[str, object]) -> dict[str, object]:
        self.db.executemany("insert or ignore into answers values (?, ?)",
                            [(q, json.dumps(a, ensure_ascii=False)) for q, a in answers.items()])
        self.db.commit()
        return answers


def _batches(items: list) -> list[list]:
    return [items[i:i + BATCH] for i in range(0, len(items), BATCH)]


class Stage:
    """The outside world as the script sees it."""

    def __init__(self, tape: Tape, log: Path, again: list[str]):
        self.tape, self.log, self.again = tape, log, again
        self.out = log.open("w", encoding="utf-8")
        self.children = 0
        self.really_run = subprocess.run

    def note(self, **what) -> None:
        self.out.write(json.dumps(what, ensure_ascii=False, sort_keys=True, default=str) + "\n")
        self.out.flush()

    def anki(self, action: str, params: dict):
        if action == "multi":
            return [{"result": self.anki(a["action"], a.get("params", {})), "error": None} for a in params["actions"]]
        if action in ASKS:
            return self.tape.ask(action, params)
        self.note(anki=action, params=params)
        return PRETEND.get(action)

    def urlopen(self, request, data=None, timeout=None, **_):
        url = request if isinstance(request, str) else request.full_url
        if not url.startswith(DEFAULT_URL):
            self.note(web=url)
            raise urllib.error.URLError("no web in a replay")
        asked = json.loads(data if data is not None else request.data)
        return io.BytesIO(json.dumps({"result": self.anki(asked["action"], asked.get("params") or {}), "error": None}).encode())

    def run(self, command, *args, **options):
        words = command.split() if isinstance(command, str) else [str(c) for c in command]
        if self._harmless(words):
            return self.really_run(command, *args, **options)
        script = next((i for i, w in enumerate(words) if w.endswith(".py") and Path(w).parent.name == "scripts"), None)
        if script is not None:
            self.children += 1
            self.note(script=Path(words[script]).name, args=words[script + 1:])
            child = [*self.again, f"{self.log}.{self.children}", *words[script:]]
            return self.really_run(child, *args, **options)
        self.note(program=[w.replace(os.getcwd(), ".") for w in words])
        text = options.get("text") or options.get("universal_newlines") or options.get("encoding")
        return subprocess.CompletedProcess(command, 0, "" if text else b"", "" if text else b"")

    def _harmless(self, words: list[str]) -> bool:
        if Path(words[0]).name == "git":
            rest = words[1:]
            while rest and rest[0] in ("-C", "-c"):
                rest = rest[2:]
            return bool(rest) and rest[0] in GIT_ASKS
        return words[0] == "uv" and "trellis" in words and "build" in words  # writes one local file

    def set(self) -> None:
        urllib.request.urlopen = self.urlopen
        subprocess.run = self.run
        subprocess.check_output = lambda command, *a, **k: self.run(command, *a, **{"stdout": subprocess.PIPE, "check": True, **k}).stdout
        subprocess.check_call = lambda command, *a, **k: self.run(command, *a, **k).returncode


def ask_anki(action: str, params: dict, urlopen=urllib.request.urlopen):
    body = json.dumps({"action": action, "version": 6, "params": params}).encode()
    with urlopen(urllib.request.Request(DEFAULT_URL, body), timeout=600) as r:
        answer = json.load(r)
    if answer["error"]:
        raise RuntimeError(f"{action}: {answer['error']}")
    return answer["result"]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("mode", choices=("record", "replay"))
    parser.add_argument("tape")
    parser.add_argument("log", type=Path)
    parser.add_argument("--at", default="2026-12-27 12:30:00", help="the time the script sees, UTC")
    parser.add_argument("--utc-offset", type=int, default=-8)
    parser.add_argument("script")
    parser.add_argument("args", nargs=argparse.REMAINDER)
    a = parser.parse_args(argv)
    import freezegun

    again = [sys.executable, os.path.abspath(__file__), a.mode, os.path.abspath(a.tape)]
    stage = Stage(Tape(a.tape, ask_anki if a.mode == "record" else None), a.log.absolute(), again)
    stage.set()
    sys.argv = [a.script, *a.args]
    sys.path.insert(0, os.path.dirname(os.path.abspath(a.script)))
    code: object = 0
    with freezegun.freeze_time(a.at, tz_offset=a.utc_offset, ignore=["sqlite3", "asyncio"]):
        try:
            runpy.run_path(a.script, run_name="__main__")
        except SystemExit as stop:
            code = stop.code or 0
    stage.note(exit=code)
    return code if isinstance(code, int) else 1


if __name__ == "__main__":
    sys.exit(main())
