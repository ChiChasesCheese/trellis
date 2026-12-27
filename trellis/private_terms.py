"""The words that identify private material, kept outside the repository (one per line, itself private).

Standard library only: the git hooks run it on a bare Python (`scripts/private_guard.py`).
"""
from __future__ import annotations

import re
from pathlib import Path

TERMS = Path.home() / ".config/trellis/private_terms.txt"


def terms() -> list[str]:
    if not TERMS.exists():
        return []
    return [t.strip() for t in TERMS.read_text(encoding="utf-8").splitlines() if t.strip() and not t.startswith("#")]


def pattern(ts: list[str]) -> re.Pattern | None:
    """Whole words, case-sensitive, the longest first; None when there is nothing to look for."""
    if not ts:
        return None
    return re.compile(r"(?<![A-Za-z0-9_])(" + "|".join(re.escape(t) for t in sorted(ts, key=len, reverse=True)) + r")(?![A-Za-z0-9_])")
