"""The Atlas's daily step: refresh the public projection, take today's Snapshot, commit and push both (ADR 0014).

    uv run python scripts/atlas_daily.py [--dry-run | --ack]

Called at the end of the morning `study_plan.py daily`. Steps: sync Anki (Chi studies on his phone, so the desktop
collection is behind until it has), project the local skeletons, write `snapshots/<date>.json`, check that the export of
it passes the private-term scan (`trellis export --require-scan`), then commit exactly those paths and push. Nothing
else in the working tree is touched or committed, and there is no pull: if the push is rejected the script says so and
stops, and Chi pulls from a normal terminal. A failure here is printed and does not fail the plan.

    --dry-run  write nothing in the repository: the Snapshot goes to a temporary folder, no commit, no state file
    --ack      Chi has looked at a continuity warning (below): reset it to the current count and exit
"""
from __future__ import annotations

import datetime as dt
import json
import shutil
import sqlite3
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
PROJECTED = ("sysdesign",)  # domains whose public skeleton is a projection of a local one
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


def publish(dry_run: bool = False) -> str:
    day = dt.date.today().isoformat()
    try:
        sync_anki()
    except Exception as exc:  # AnkiConnectError, or Anki not running
        return f"atlas: Anki did not sync ({str(exc)[:120]}); no Snapshot taken"
    if dry_run:
        tmp = Path(tempfile.mkdtemp())
        try:
            path = take_snapshot(tmp, day)
            nodes = sum(len(d["nodes"]) for d in json.loads(path.read_text())["domains"].values())
            return f"atlas: dry run, would commit snapshots/{day}.json ({nodes} node entries, written to a temp folder)"
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    for domain in PROJECTED:
        if (ROOT / "skeleton" / f"{domain}.yaml").exists():
            sh("uv", "run", "python", "scripts/atlas_project.py", domain)
    take_snapshot(ROOT, day)
    paths = [f"snapshots/{day}.json"] + [f"atlas/skeletons/{d}.yaml" for d in PROJECTED
                                         if (ROOT / "atlas" / "skeletons" / f"{d}.yaml").exists()]
    changed = sh("git", "status", "--porcelain", "--", *paths).stdout.strip()
    if not changed:
        return "atlas: nothing new"
    out = Path(tempfile.mkdtemp()) / "atlas-data"
    try:
        check = sh("uv", "run", "trellis", "export", "--out", str(out), "--require-scan", check=False)
    finally:
        shutil.rmtree(out.parent, ignore_errors=True)
    if check.returncode != 0:
        return f"atlas: export check failed, nothing committed: {(check.stderr or check.stdout).strip()[:300]}"
    sh("git", "add", "--", *paths)
    sh("git", "commit", "-q", "-m", f"Snapshot {day}", "--", *paths)
    push = sh("git", "push", "-q", check=False)
    if push.returncode != 0:
        return (f"atlas: committed, but the push was rejected or failed ({push.stderr.strip()[:200]}); "
                "pull from a normal terminal, then push")
    return "atlas: committed and pushed"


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
