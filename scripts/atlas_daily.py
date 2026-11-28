"""The Atlas's daily step: refresh the public projection, take today's Snapshot, commit and push both (ADR 0014).

    uv run python scripts/atlas_daily.py [--dry-run]

Called at the end of the morning `study_plan.py daily`. Only `snapshots/<date>.json` and the projections under
`atlas/skeletons/` are committed, by path, so whatever else is in the working tree stays out of the commit. A failure
here is printed and does not fail the plan. The push publishes the day's per-node counts (no per-card times).
"""
from __future__ import annotations

import datetime as dt
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROJECTED = ("sysdesign",)  # domains whose public skeleton is a projection of a local one


def sh(*cmd: str, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, check=check)


def publish(dry_run: bool = False) -> str:
    day = dt.date.today().isoformat()
    for domain in PROJECTED:
        if (ROOT / "skeleton" / f"{domain}.yaml").exists():
            sh("uv", "run", "python", "scripts/atlas_project.py", domain)
    sh("uv", "run", "trellis", "snapshot")
    paths = [f"snapshots/{day}.json"] + [f"atlas/skeletons/{d}.yaml" for d in PROJECTED
                                         if (ROOT / "atlas" / "skeletons" / f"{d}.yaml").exists()]
    changed = sh("git", "status", "--porcelain", "--", *paths).stdout.strip()
    if not changed:
        return "atlas: nothing new"
    if dry_run:
        return "atlas: would commit\n" + changed
    sh("git", "pull", "--rebase", "--autostash", "-q", check=False)
    sh("git", "add", "--", *paths)
    sh("git", "commit", "-q", "-m", f"Snapshot {day}", "--", *paths)
    push = sh("git", "push", "-q", check=False)
    return "atlas: committed" + ("" if push.returncode == 0 else f", push failed: {push.stderr.strip()[:200]}")


if __name__ == "__main__":
    try:
        print(publish(dry_run="--dry-run" in sys.argv))
    except subprocess.CalledProcessError as exc:
        print(f"atlas: {' '.join(exc.cmd[:4])} failed: {(exc.stderr or '').strip()[:300]}")
