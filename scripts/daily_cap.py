"""A budget for new cards on the focus decks, a normal pace on the rest, nothing under the idle decks. Dry run by default.

    uv run python scripts/daily_cap.py            # show what would change
    uv run python scripts/daily_cap.py --apply    # write the presets through AnkiConnect, then sync

The settings live in sources/local/plan/config.json:

    "caps": {"total": 100, "mix": "reviews-first",
             "decks": {"系统设计": 30, "2 算法模式识别": 10, ...},   # the focus decks: their numbers must sum to `total`
             "open": {"Sr 工作方法": 20, ...},                   # other decks: every card stays available at a normal pace
             "open_mix": "new-first",                            # how the open decks order new cards and reviews
             "zero": ["算法知识树（灵神题单）"],                  # top-level decks whose new cards come only through a daily deck
             "zero_under": ["📦 其他"]}                          # every preset used below these decks gets 0

A top-level deck that is not named anywhere is left exactly as it is (a planner may own it, e.g. 碎片速刷).
A deck's limit is its preset's `new.perDay`. Focus decks show reviews before new cards, so their budget is a ceiling:
on a short day the reviews are done first and fewer new cards are seen. Anki has no collection-wide limit, and opening
a sub-deck directly applies that sub-deck's own count, so this is a budget, not a lock.

Other scripts set presets too (study_plan, quick_plan, company_deck, anki-align). Run this last — study_plan's
`daily` calls it at its end — so these numbers win every morning. The work is in planner/apply/presets.py. The previous values are saved once per day in
sources/local/plan/preset_backup-<date>.json.
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from planner.apply import presets  # noqa: E402
from planner.inputs import config  # noqa: E402


def main() -> int:
    presets.set_caps(config.load(), apply="--apply" in sys.argv)
    return 0


if __name__ == "__main__":
    sys.exit(main())
