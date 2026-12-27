"""Check one chunk of recognition questions written by a card agent, and merge its parts for import.

    uv run python scripts/recog_review.py 03            # checks; writes sources/local/quiz/recog-bulk-03.json when clean
    uv run python scripts/recog_review.py 03 --show     # also print every question on two lines, for reading

The checks are in planner/questions/chunks.py (review_recog).
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from planner.questions import chunks  # noqa: E402

if __name__ == "__main__":
    sys.exit(chunks.review_recog(sys.argv[1], "--show" in sys.argv))
