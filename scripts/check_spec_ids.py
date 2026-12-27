"""Every requirement in changes/ has a test, and no test names a requirement that does not exist.

    python3 scripts/check_spec_ids.py

A requirement is a heading `### DP-1 …` in changes/*/specs/*/spec.md. Its test is a Python function `test_DP_1_…` or a test of the
Atlas app whose title starts with `DP-1`. One that a test cannot hold says so with a line `- **CHECKED BY** [run 2](…)`, which
must point at an entry of docs/runs/README.md. A change counts once work on it has started: its tasks.md has a ticked box.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HEADING = re.compile(r"^### ([A-Z]{2}-\d+)", re.M)


def requirements(change: Path) -> dict[str, str]:
    """id -> the text under its heading."""
    out = {}
    for spec in sorted(change.glob("specs/*/spec.md")):
        parts = HEADING.split(spec.read_text(encoding="utf-8"))
        out |= dict(zip(parts[1::2], parts[2::2], strict=True))
    return out


def tested(root: Path) -> set[str]:
    python = "\n".join(p.read_text(encoding="utf-8") for p in (root / "tests").rglob("test_*.py"))
    app = "\n".join(p.read_text(encoding="utf-8") for p in (root / "atlas/app/src").rglob("*.test.ts*"))
    return ({f"{a}-{n}" for a, n in re.findall(r"^\s*(?:async )?def test_([A-Z]{2})_(\d+)_", python, re.M)}
            | set(re.findall(r"""\b(?:it|test|describe)(?:\.each\([^)]*\))?\(\s*["'`]([A-Z]{2}-\d+)\b""", app)))


def problems(root: Path) -> list[str]:
    changes = [c for c in sorted((root / "changes").glob("*")) if (c / "tasks.md").is_file()]
    known = {c.name: requirements(c) for c in changes}
    runs = (root / "docs/runs/README.md").read_text(encoding="utf-8")
    have = tested(root)
    found = [f"{i}: in two changes" for i in sorted({i for a in known for i in known[a] for b in known if a < b and i in known[b]})]
    for change in changes:
        if "- [x]" not in (change / "tasks.md").read_text(encoding="utf-8"):
            continue
        for number, text in known[change.name].items():
            run = re.search(r"\*\*CHECKED BY\*\* \[run (\d+)\]", text)
            if run and f"\n## {run[1]} " not in runs:
                found.append(f"{number}: run {run[1]} is not in docs/runs/README.md")
            elif not run and number not in have:
                found.append(f"{number}: no test")
    every = {i for ids in known.values() for i in ids}
    return found + [f"{i}: a test names it, no spec has it" for i in sorted(have - every)]


def main() -> int:
    found = problems(ROOT)
    print("\n".join(found) or "every requirement has its test")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
