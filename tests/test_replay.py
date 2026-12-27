"""scripts/replay.py: a script runs, and nothing outside the checkout changes."""
import json
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import replay  # noqa: E402

pytest.importorskip("freezegun")
CARDS = {1: {"cardId": 1, "deckName": "A"}, 2: {"cardId": 2, "deckName": "B"}}


def live(action, params):
    return {"findCards": [2, 1], "cardsInfo": [CARDS[i] for i in params.get("cards", [])]}[action]


@pytest.fixture
def lab(tmp_path):
    (tmp_path / "scripts").mkdir()
    replay.Tape(str(tmp_path / "tape"), live).ask("findCards", {"query": "deck:A"})
    replay.Tape(str(tmp_path / "tape"), live).ask("cardsInfo", {"cards": [1, 2]})

    def run(code: str):
        (tmp_path / "scripts/job.py").write_text(code, encoding="utf-8")
        done = subprocess.run([sys.executable, str(ROOT / "scripts/replay.py"), "replay", "tape", "log", "scripts/job.py"],
                              cwd=tmp_path, capture_output=True, text=True, env={"PYTHONPATH": str(ROOT)})
        return done, [json.loads(line) for line in (tmp_path / "log").read_text(encoding="utf-8").splitlines()]
    return run


def test_DP_5_changes_are_written_down_and_not_made(lab, tmp_path):
    done, log = lab("""
import subprocess, urllib.request
from trellis.anki import invoke
print(invoke("findCards", query="deck:A"), [c["deckName"] for c in invoke("cardsInfo", cards=[2, 1])])
invoke("changeDeck", cards=[1], deck="B")
subprocess.run(["touch", "made"])
try:
    urllib.request.urlopen("https://example.org")
except OSError as refused:
    print("refused")
""")
    assert done.stdout.splitlines() == ["[2, 1] ['B', 'A']", "refused"], done.stderr
    assert log == [{"anki": "changeDeck", "params": {"cards": [1], "deck": "B"}}, {"program": ["touch", "made"]},
                   {"web": "https://example.org"}, {"exit": 0}]
    assert not (tmp_path / "made").exists()


def test_DP_5_a_question_that_is_not_on_the_tape_stops_the_run(lab):
    done, _ = lab('from trellis.anki import invoke\ninvoke("findCards", query="deck:other")\n')
    assert done.returncode != 0 and "NotOnTape: findCards" in done.stderr and "deck:other" in done.stderr


def test_DP_5_the_clock_stands_still_and_children_play_too(lab, tmp_path):
    (tmp_path / "scripts/child.py").write_text('from trellis.anki import invoke\ninvoke("sync")\n', encoding="utf-8")
    done, log = lab("""
import subprocess, sys
from datetime import datetime
print(datetime.now())
subprocess.run([sys.executable, "scripts/child.py", "x"], check=True)
""")
    assert done.stdout.startswith("2026-12-27 04:30:00"), done.stderr
    assert log[0] == {"script": "child.py", "args": ["x"]}
    assert json.loads((tmp_path / "log.1").read_text().splitlines()[0]) == {"anki": "sync", "params": {}}
