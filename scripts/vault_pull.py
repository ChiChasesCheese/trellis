"""Fast-forward main on a checkout whose vault is also written by Obsidian Sync.

    python3 scripts/vault_pull.py            # fetch, then fast-forward
    python3 scripts/vault_pull.py --check    # say what would happen, change nothing

Sync often delivers a pushed note before git does. `git pull` then stops ("untracked working tree files would be
overwritten"), and so does the Git plugin, every five minutes. The bytes on disk are already the ones being pulled, so this
stages exactly those files and fast-forwards. A file that differs from origin/main is never touched: it is listed, exit 1.
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path


def git(*args: str, stdin: str | None = None) -> str:
    return subprocess.run(["/usr/bin/git", *args], input=stdin, capture_output=True, text=True, check=True).stdout


def main() -> int:
    root = Path(git("rev-parse", "--show-toplevel").strip())
    git("fetch", "-q", "origin", "main")
    ahead, behind = map(int, git("rev-list", "--left-right", "--count", "HEAD...origin/main").split())
    if git("branch", "--show-current").strip() != "main" or ahead:
        print(f"not a plain main checkout ({ahead} local commits); nothing done")
        return 1
    if not behind:
        print("already up to date")
        return 0
    head, target = tree("HEAD"), tree("origin/main")
    same, conflict = [], []
    for path in sorted(p for p in head.keys() | target.keys() if head.get(p) != target.get(p)):
        file = root / path
        if not file.is_file() or file.is_symlink():
            if path in head and path in target and not file.is_symlink():
                conflict.append(path)  # deleted here, changed there
            continue
        blob = git("hash-object", "--", str(file)).strip()
        if blob == target.get(path):
            same.append(path)
        elif blob != head.get(path):
            conflict.append(path)
    print(f"{behind} commits; {len(same)} files already delivered by Sync; {len(conflict)} differ")
    if conflict:
        print("differ from origin/main, compare by hand:", *conflict, sep="\n  ")
        return 1
    if "--check" in sys.argv:
        return 0
    if same:
        git("-C", str(root), "update-index", "--add", "-z", "--stdin", stdin="\0".join(same) + "\0")
    git("-C", str(root), "merge", "-q", "--ff-only", "origin/main")
    print("now at", git("log", "--oneline", "-1").strip())
    return 0


def tree(ref: str) -> dict[str, str]:
    out = {}
    for entry in git("ls-tree", "-r", "-z", "--full-tree", ref).split("\0"):
        if entry:
            meta, path = entry.split("\t", 1)
            out[path] = meta.split()[2]
    return out


if __name__ == "__main__":
    sys.exit(main())
