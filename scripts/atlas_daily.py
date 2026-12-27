"""Bring the public Atlas up to date with Anki (ADR 0014, 0018).

    uv run python scripts/atlas_daily.py [--dry-run | --ack]

Steps: sync Anki (Chi studies on his phone, so the desktop collection is behind until it has), take today's Snapshot,
check that an export passes the private-term scan, then add the Snapshot to the data branch `atlas-progress` and push it.
That push builds the site (.github/workflows/progress.yml). `main` gets no commit and no working tree changes. A run
later the same day replaces the day's file, so each date keeps its last state.

A LaunchAgent on the machine where Anki runs calls it four times a day (scripts/install_atlas_progress.sh), at fixed
hours so that the times say nothing about when Chi studies. The morning `study_plan.py daily` calls it too.

    --dry-run  sync, take the Snapshot in a temporary folder and scan, but push nothing and write no state file
    --ack      Chi has looked at a continuity warning (below): reset it to the current count and exit
"""
from __future__ import annotations

import datetime as dt
import json
import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
PROJECTED = ("sysdesign",)  # domains whose public skeleton is a projection of a local one
BRANCH = "atlas-progress"  # data only: snapshots/ and the workflow that starts a site build
COLLECTION = Path.home() / "Library/Application Support/Anki2/User 1/collection.anki2"
CONTINUITY_STATE = ROOT / "sources/local/plan/continuity.json"


def sh(*cmd: str, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, check=check)


def orphan_count(col: Path) -> int:
    """Reviewed cards that no longer exist, read from a copy of the collection (with its write-ahead log: the
    reviews made since Anki last checkpointed live there, and are the ones a restructure would have orphaned)."""
    tmp = Path(tempfile.mkdtemp())
    try:
        copy = tmp / "c.anki2"
        shutil.copy2(col, copy)
        wal = col.with_name(col.name + "-wal")
        if wal.exists():
            shutil.copy2(wal, tmp / "c.anki2-wal")
        db = sqlite3.connect(copy)
        try:
            return db.execute("select count(distinct r.cid) from revlog r left join cards c on c.id = r.cid "
                              "where c.id is null and r.type in (0,1,2,3)").fetchone()[0]
        finally:
            db.close()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def continuity(col: Path = COLLECTION, state: Path = CONTINUITY_STATE, today: str | None = None,
               dry_run: bool = False, ack: bool = False) -> str:
    """A rise in the number of reviewed cards that no longer exist means a restructure deleted cards with history.
    Anki keeps daily backups, so caught today it can be undone today. The warning stays until `--ack`: the state
    keeps `baseline` (the count Chi accepted) and `highest` (the most seen since), and warns while highest > baseline,
    so a second run of the day, or tomorrow's, still warns."""
    if not col.exists():
        return "continuity: no collection here"
    orphans = orphan_count(col)
    old = json.loads(state.read_text()) if state.exists() else {}
    baseline = old.get("baseline", old.get("orphans", orphans))
    highest = max(old.get("highest", baseline), orphans)
    if ack:
        baseline = highest = orphans
    if not dry_run:
        state.parent.mkdir(parents=True, exist_ok=True)
        state.write_text(json.dumps({"date": today or dt.date.today().isoformat(), "orphans": orphans,
                                     "baseline": baseline, "highest": highest}))
    if ack:
        return f"continuity: acknowledged at {orphans}"
    if highest > baseline:
        return (f"continuity: WARNING {highest - baseline} reviewed card(s) disappeared since the last acknowledged "
                f"run ({orphans} now, {highest} at most) — restore from Anki's backups before the history is gone "
                "for good, then run `scripts/atlas_daily.py --ack`")
    return f"continuity: ok ({orphans} reviewed cards gone before tracking began)"


def sync_anki() -> None:
    """Pull the phone's reviews into the desktop collection and wait until AnkiConnect answers again.
    `invoke` already retries while the collection is busy."""
    from trellis.anki import invoke
    invoke("sync")
    invoke("deckNames")


def take_snapshot(root: Path, day: str) -> Path:
    from trellis.anki import invoke
    from trellis.atlas import Scope, company_words, load_config, load_published, tracked_files
    from trellis.snapshot import build_snapshot, write_snapshot
    config = load_config(ROOT)
    tracked = tracked_files(ROOT)
    published, _ = load_published(ROOT, Scope(config, company_words(config, tracked)), tracked)
    snap = build_snapshot(published, lambda action, _url=None, **params: invoke(action, **params), date=day)
    return write_snapshot(root, snap)


def export_check() -> str:
    """The private-term scan over a full export; empty when it passes."""
    out = Path(tempfile.mkdtemp())
    try:
        check = sh("uv", "run", "trellis", "export", "--out", str(out / "atlas-data"), "--require-scan", check=False)
    finally:
        shutil.rmtree(out, ignore_errors=True)
    return "" if check.returncode == 0 else (check.stderr or check.stdout).strip()[:300]


def push_progress(snapshot: Path, repo: Path = ROOT, remote: str = "origin") -> str:
    """Put today's Snapshot on the data branch and push it; the push starts the site build. The branch is built with
    git plumbing on top of the remote's tip, so no working tree, index or local branch is touched."""
    def git(*args: str, stdin: str | None = None, env: dict | None = None, check: bool = True):
        return subprocess.run(["git", *args], cwd=repo, input=stdin, capture_output=True, text=True, check=check,
                              env={**os.environ, **(env or {})})
    git("fetch", "-q", remote, f"+refs/heads/{BRANCH}:refs/remotes/{remote}/{BRANCH}")
    tip = git("rev-parse", f"refs/remotes/{remote}/{BRANCH}").stdout.strip()
    name = f"snapshots/{snapshot.name}"
    blob = git("hash-object", "-w", str(snapshot)).stdout.strip()
    if git("rev-parse", "-q", "--verify", f"{tip}:{name}", check=False).stdout.strip() == blob:
        return "atlas: no new progress"
    with tempfile.TemporaryDirectory() as tmp:
        index = {"GIT_INDEX_FILE": str(Path(tmp) / "index")}
        git("read-tree", tip, env=index)
        git("update-index", "--add", "--cacheinfo", f"100644,{blob},{name}", env=index)
        tree = git("write-tree", env=index).stdout.strip()
    commit = git("commit-tree", tree, "-p", tip, "-m", f"Snapshot {snapshot.stem}").stdout.strip()
    push = git("push", "-q", remote, f"{commit}:refs/heads/{BRANCH}", check=False)
    if push.returncode != 0:
        return f"atlas: the push failed ({push.stderr.strip()[:200]}); the next run tries again"
    return f"atlas: progress of {snapshot.stem} pushed"


def publish_projection() -> str:
    """Commit to `main` the public skeletons that are projections of local ones, when a local one changed. Only a checkout
    that holds the local skeleton does anything here."""
    paths = []
    for domain in PROJECTED:
        if (ROOT / "skeleton" / f"{domain}.yaml").exists():
            sh("uv", "run", "python", "scripts/atlas_project.py", domain)
            paths.append(f"atlas/skeletons/{domain}.yaml")
    if not paths or not sh("git", "status", "--porcelain", "--", *paths).stdout.strip():
        return "atlas: public skeletons unchanged"
    if problem := export_check():
        return f"atlas: export check failed, skeletons not committed: {problem}"
    sh("git", "add", "--", *paths)
    sh("git", "commit", "-q", "-m", "Atlas: public skeletons follow the local ones", "--", *paths)
    push = sh("git", "push", "-q", check=False)
    if push.returncode != 0:
        return (f"atlas: skeletons committed, but the push failed ({push.stderr.strip()[:200]}); "
                "pull from a normal terminal, then push")
    return "atlas: public skeletons pushed"


def publish(dry_run: bool = False) -> str:
    day = dt.date.today().isoformat()
    try:
        sync_anki()
    except Exception as exc:  # AnkiConnectError, or Anki not running
        return f"atlas: Anki did not sync ({str(exc)[:120]}); no Snapshot taken"
    with tempfile.TemporaryDirectory() as tmp:
        path = take_snapshot(Path(tmp), day)
        if problem := export_check():
            return f"atlas: export check failed, nothing pushed: {problem}"
        if dry_run:
            nodes = sum(len(d["nodes"]) for d in json.loads(path.read_text())["domains"].values())
            return f"atlas: dry run, would push {path.name} ({nodes} node entries)"
        return push_progress(path)


if __name__ == "__main__":
    args = sys.argv[1:]
    try:
        if "--ack" in args:
            print(continuity(ack=True))
        else:
            print(publish(dry_run="--dry-run" in args))
            print(continuity(dry_run="--dry-run" in args))
    except subprocess.CalledProcessError as exc:
        print(f"atlas: {' '.join(exc.cmd[:4])} failed: {(exc.stderr or '').strip()[:300]}")
