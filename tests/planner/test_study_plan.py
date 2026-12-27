"""PL-5: the order of the morning's steps and which of them write. Every step is a recorder; what is checked is who is asked, in what
order, with which flag."""
import fcntl
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts"))
import study_plan  # noqa: E402

from planner.inputs import config  # noqa: E402


@pytest.fixture
def steps(monkeypatch):
    log = []

    def record(name, result=None):
        def step(*args, **kwargs):
            log.append(name)
            return result(*args) if callable(result) else result
        return step

    day = SimpleNamespace(sprint_built=None, dive=SimpleNamespace(items=[{"card": 5}]))
    quick = SimpleNamespace(result={"per_day": 3})
    inputs = SimpleNamespace(exam=SimpleNamespace(model="model"))
    sp = study_plan
    monkeypatch.setattr(sp.config, "load", lambda: {})
    monkeypatch.setattr(sp.system_design, "build", record("build", inputs))
    monkeypatch.setattr(sp, "call", record("call"))
    monkeypatch.setattr(sp.dealing, "write_day", record("quick.write"))
    monkeypatch.setattr(sp, "for_the_day", record("for_the_day", lambda *a: quick))
    monkeypatch.setattr(sp.lc_analysis, "main", record("lc_analysis"))
    monkeypatch.setattr(sp.lc_tree, "reviews_view", record("reviews_view", "lc"))
    monkeypatch.setattr(sp.sprint_decks, "names", lambda cfg: [])
    monkeypatch.setattr(sp.sprint_decks, "reserved", lambda cfg: set())
    monkeypatch.setattr(sp.today, "read", lambda inputs, decks, reserved, lc, reviews: log.append(("read", lc,
            reviews)) or SimpleNamespace(logs={}, due_count=0))
    monkeypatch.setattr(sp, "decide", lambda *a: log.append(("decide", a[-1])) or day)
    monkeypatch.setattr(sp.saved, "sprint", record("saved.sprint"))
    monkeypatch.setattr(sp.saved, "deep_dive", record("saved.deep_dive"))
    monkeypatch.setattr(sp.files, "history", lambda: [])
    monkeypatch.setattr(sp.challenge, "line_for_report", lambda dry: log.append(("challenge", dry)) or "")
    monkeypatch.setattr(sp, "line", lambda result: "")
    monkeypatch.setattr(sp.page, "build", record("page.build", SimpleNamespace()))
    monkeypatch.setattr(sp.page, "write", record("page.write"))
    monkeypatch.setattr(sp.page, "summary_lines", lambda day, report: [])
    monkeypatch.setattr(sp.decks, "redeal_dive", record("redeal", 7))
    monkeypatch.setattr(sp.decks, "send_home", record("send_home"))
    monkeypatch.setattr(sp.decks, "deal_dive", record("deal_dive"))
    monkeypatch.setattr(sp.presets, "owned_decks", record("owned_decks"))
    monkeypatch.setattr(sp.presets, "deep_dive", record("presets.deep_dive"))
    monkeypatch.setattr(sp.subprocess, "run", record("study_map"))
    return log


def test_PL_5_a_report_changes_nothing(steps):
    study_plan.morning(apply=False)
    assert steps == ["build", "call", "for_the_day", "reviews_view", ("read", "lc", True), ("decide", {"per_day": 3}), "saved.sprint",
            ("challenge", True),
                     "page.build", "page.write"]


def test_PL_5_a_daily_run_decides_before_it_writes_and_the_quick_deck_is_written_after_the_decision(steps):
    study_plan.morning(apply=True)
    assert steps == ["build", "call", "for_the_day", "lc_analysis", "reviews_view", ("read", "lc", True), ("decide", {"per_day": 3}),
            "quick.write", "saved.sprint",
                     ("challenge", False), "page.build", "page.write", "send_home", "deal_dive", "owned_decks", "presets.deep_dive",
                     "saved.deep_dive", "study_map", "call"]


def test_PL_5_a_failure_in_the_plan_leaves_the_quick_deck_as_it_was(steps, monkeypatch):
    def broken(*args):
        raise RuntimeError("the plan failed")

    monkeypatch.setattr(study_plan, "decide", broken)
    with pytest.raises(RuntimeError):
        study_plan.morning(apply=True)
    assert "quick.write" not in steps


def test_PL_5_the_deep_run_deals_one_deck_and_leaves_the_rest(steps):
    study_plan.morning(apply=True, deep_only=True)
    assert steps == ["build", "call", "for_the_day", ("read", None, False), ("decide", {"per_day": 3}), "saved.sprint", ("challenge",
            False), "page.build",
                     "redeal", "presets.deep_dive", "saved.deep_dive", "call"]


def test_PL_5_one_rebuild_at_a_time(steps, monkeypatch, tmp_path, capsys):
    monkeypatch.setattr(config, "LOCK", tmp_path / "daily.lock")
    monkeypatch.setattr(sys, "argv", ["study_plan.py", "daily"])
    monkeypatch.setattr(study_plan, "after_the_plan", lambda deep_only: steps.append(("after", deep_only)) or 0)
    assert study_plan.main() == 0 and steps[-1] == ("after", False) and (tmp_path / "daily.lock").exists()
    steps.clear()
    with open(tmp_path / "daily.lock", "w") as held:
        fcntl.flock(held, fcntl.LOCK_EX)
        assert study_plan.main() == 1
    assert steps == [] and "another daily run holds the lock" in capsys.readouterr().out


def test_PL_5_a_deep_run_and_a_failing_follow_up_job(steps, monkeypatch, tmp_path, capsys):
    monkeypatch.setattr(config, "LOCK", tmp_path / "daily.lock")
    monkeypatch.setattr(sys, "argv", ["study_plan.py", "deep"])
    monkeypatch.setattr(study_plan, "after_the_plan", lambda deep_only: steps.append(("after", deep_only)) or 1)
    assert study_plan.main() == 1 and steps[-1] == ("after", True)


def test_PL_5_each_follow_up_job_runs_on_its_own(monkeypatch, capsys):
    ran = []

    def job(name, fails=False):
        def run():
            ran.append(name)
            if fails:
                raise RuntimeError(name + " broke")
        return run

    monkeypatch.setattr(study_plan, "caps_and_learning", job("caps", fails=True))
    monkeypatch.setattr(study_plan, "algorithm_deck", job("algorithm"))
    monkeypatch.setattr(study_plan, "test_deck_backs", job("backs"))
    monkeypatch.setattr(study_plan, "atlas", job("atlas", fails=True))
    assert study_plan.after_the_plan(deep_only=False) == 2
    assert ran == ["caps", "algorithm", "backs", "atlas"]
    out = capsys.readouterr().out
    assert "daily_cap: caps broke" in out and "atlas: atlas broke" in out
    ran.clear()
    assert study_plan.after_the_plan(deep_only=True) == 1 and ran == ["caps", "algorithm"]  # `deep` re-deals one deck and no more


def test_PL_5_a_job_that_ends_with_system_exit_does_not_stop_the_next_ones(monkeypatch, capsys):
    ran = []

    def leaves_missing():
        ran.append("algorithm")
        raise SystemExit("our_leaves.json: no node x")  # what lc_tree and inputs/built raise

    monkeypatch.setattr(study_plan, "caps_and_learning", lambda: ran.append("caps"))
    monkeypatch.setattr(study_plan, "algorithm_deck", leaves_missing)
    monkeypatch.setattr(study_plan, "test_deck_backs", lambda: ran.append("backs"))
    monkeypatch.setattr(study_plan, "atlas", lambda: ran.append("atlas"))
    assert study_plan.after_the_plan(deep_only=False) == 1 and ran == ["caps", "algorithm", "backs", "atlas"]
    assert "algorithm deck: our_leaves.json: no node x" in capsys.readouterr().out
