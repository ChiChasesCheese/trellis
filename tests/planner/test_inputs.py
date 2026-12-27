import json
import subprocess
import sys
from pathlib import Path

from tests.planner import mini

ROOT = Path(__file__).resolve().parents[2]
CHILD = """
import json, sys
from pathlib import Path
from tests.planner import mini
print(json.dumps(mini.digest(Path(sys.argv[1]), json.loads(sys.argv[2]))))
"""


def alone(root: Path, cfg: dict) -> dict:
    """The digest of a config in a process of its own, which has planned nothing before."""
    out = subprocess.run([sys.executable, "-c", CHILD, str(root), json.dumps(cfg)], cwd=ROOT, capture_output=True, text=True, check=True,
                         env={"PYTHONPATH": str(ROOT), "PYTHONHASHSEED": "0", "PATH": ""})
    return json.loads(out.stdout)


def test_the_invented_deck_is_planned(tmp_path):
    got = mini.digest(mini.make_project(tmp_path), {})
    assert [c[0] for c in got["cards"]] == ["c-cache", "c-feed", "c-queue", "c-url"]
    # each question leans on the concept it needs
    assert {tuple(e[:2]) for e in got["edges"]} == {("q.url", "t.cache"), ("q.feed", "t.queue")}
    more = mini.digest(tmp_path, {"spread": 0.9})
    assert more["weights"]["cache.hit"] > got["weights"]["cache.hit"]  # a larger spread moves a question's weight onto the point it needs


def test_PL_3_the_second_of_two_configs_is_planned_as_if_it_were_alone(tmp_path):
    root = mini.make_project(tmp_path)
    first = mini.digest(root, {"skip": ["q.feed"], "spread": 0.9})
    second = mini.digest(root, {})
    assert first != second  # the configs really differ: one drops a question, and the spread moves weight onto the points it needs
    assert [c[0] for c in first["cards"]] == ["c-cache", "c-queue", "c-url"]
    as_json = lambda digest: json.loads(json.dumps(digest))  # noqa: E731
    assert as_json(second) == alone(root, {})
    assert as_json(first) == alone(root, {"skip": ["q.feed"], "spread": 0.9})


def test_PL_1_a_deck_without_exam_points_stops_with_one_clear_error(tmp_path):
    import shutil

    import pytest

    root = mini.make_project(tmp_path)
    shutil.rmtree(root / "kp")
    with pytest.raises(RuntimeError, match="no exam points"):
        mini.build(root, {})
