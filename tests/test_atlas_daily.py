"""scripts/atlas_daily.py: the continuity warning keeps its state until it is acknowledged."""

from __future__ import annotations

import json
import sqlite3
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import atlas_daily  # noqa: E402


def collection(path: Path, gone: int, alive: int = 2) -> Path:
    """A collection whose revlog has `gone` reviewed cards with no card and `alive` with one."""
    db = sqlite3.connect(path)
    db.execute("create table cards (id integer)")
    db.execute("create table revlog (id integer, cid integer, type integer)")
    for n in range(alive):
        db.execute("insert into cards values (?)", (n,))
        db.execute("insert into revlog values (?, ?, 1)", (n, n))
    for n in range(gone):
        db.execute("insert into revlog values (?, ?, 1)", (1000 + n, 1000 + n))
    db.commit()
    db.close()
    return path


def run(col, state, **kw):
    return atlas_daily.continuity(col, state, today="2026-11-28", **kw)


def test_a_rise_warns_on_every_run_until_it_is_acknowledged(tmp_path):
    state = tmp_path / "continuity.json"
    col = collection(tmp_path / "c.anki2", gone=3)
    assert run(col, state).startswith("continuity: ok (3 ")
    collection_after = collection(tmp_path / "d.anki2", gone=5)
    first = run(collection_after, state)
    assert "WARNING 2 reviewed card(s)" in first and "--ack" in first
    assert "WARNING 2" in run(collection_after, state)              # the second run still warns
    assert "WARNING 2" in run(collection(tmp_path / "e.anki2", gone=4), state)    # a partial restore: the peak is kept
    assert run(collection_after, state, ack=True) == "continuity: acknowledged at 5"
    assert run(collection_after, state).startswith("continuity: ok")
    assert json.loads(state.read_text())["baseline"] == 5


def test_an_old_state_file_is_read_and_a_dry_run_writes_nothing(tmp_path):
    state = tmp_path / "continuity.json"
    state.write_text(json.dumps({"date": "2026-11-27", "orphans": 3}))
    col = collection(tmp_path / "c.anki2", gone=4)
    assert "WARNING 1" in run(col, state, dry_run=True)
    assert json.loads(state.read_text()) == {"date": "2026-11-27", "orphans": 3}
    assert "WARNING 1" in run(col, state)


def test_the_wal_file_is_copied_with_the_collection(tmp_path):
    """Reviews made since Anki's last checkpoint sit in the -wal file; a copy without it would miss them."""
    col = tmp_path / "c.anki2"
    db = sqlite3.connect(col)
    db.execute("pragma journal_mode=wal")
    db.execute("pragma wal_autocheckpoint=0")
    db.execute("create table cards (id integer)")
    db.execute("create table revlog (id integer, cid integer, type integer)")
    db.commit()
    db.execute("insert into revlog values (1, 77, 1)")             # an orphan that only the log holds
    db.commit()
    assert col.with_name(col.name + "-wal").stat().st_size > 0
    assert atlas_daily.orphan_count(col) == 1
    db.close()


def test_progress_goes_to_the_data_branch_and_touches_nothing_else(tmp_path):
    def git(cwd, *args):
        return subprocess.run(["git", *args], cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()
    remote, repo = tmp_path / "remote.git", tmp_path / "repo"
    git(tmp_path, "init", "-q", "--bare", "-b", "main", str(remote))
    git(tmp_path, "init", "-q", "-b", "main", str(repo))
    git(repo, "config", "user.email", "t@example.com")
    git(repo, "config", "user.name", "t")
    git(repo, "remote", "add", "origin", str(remote))
    (repo / "snapshots").mkdir()
    (repo / "snapshots/2026-11-28.json").write_text("old\n")
    git(repo, "add", "-A")
    git(repo, "commit", "-qm", "one")
    git(repo, "push", "-q", "origin", "main", "main:atlas-progress")
    head = git(repo, "rev-parse", "HEAD")
    snap = tmp_path / "2026-12-27.json"
    snap.write_text("a\n")
    assert "pushed" in atlas_daily.push_progress(snap, repo)
    assert atlas_daily.push_progress(snap, repo) == "atlas: no new progress"
    snap.write_text("b\n")                                          # later the same day: the day's file is replaced
    assert "pushed" in atlas_daily.push_progress(snap, repo)
    assert git(remote, "show", "atlas-progress:snapshots/2026-12-27.json") == "b"
    assert git(remote, "show", "atlas-progress:snapshots/2026-11-28.json") == "old"
    assert git(repo, "rev-parse", "HEAD") == head and git(repo, "status", "--porcelain") == ""
