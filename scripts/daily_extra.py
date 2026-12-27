"""What the daily plan would take for review today, from every deck, without writing anything.

    uv run python scripts/daily_extra.py            # dry run

Every due card of every deck is ranked by deck weight x (0.3 + value) x urgency; each deck takes its budget and the rest wait in
their decks (planner/decide/reviews.py). The plan only reports this: no deck is dealt from it.
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))
import lc_tree  # noqa: E402
from planner.decide import reviews  # noqa: E402
from planner.inputs import config, files  # noqa: E402
from planner.inputs import reviews as read  # noqa: E402


def main() -> int:
    got = reviews.choose(config.load(), {}, read.read(), files.homes(), lc_tree.reviews_view(), set())
    print(f"reviews: {len(got.taken)} taken, {got.backlog} left in their decks · {got.by_deck}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
