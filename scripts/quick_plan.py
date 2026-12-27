"""Quick deck planner: one order for the cards not yet seen and the day's number of new ones, both from the answers so far.

    uv run python scripts/quick_plan.py             # what it would do, nothing written to Anki
    uv run python scripts/quick_plan.py --apply     # deal the day's cards, set the day's limit (study_plan.py daily does this)

There are no day batches for the learner: every unseen card has one priority, the list is sorted by it and cut at the
day's number. The priority of a card is

    weight of its point × need × fit × related × hold

* need: how likely the point is to be news. How well a point is known is predicted from the first answers so far:
  the overall level, the topic, and how the point's prerequisites went. Small samples are shrunk towards the overall
  level, so one answer moves a topic a little and ten move it a lot.
* fit: the difficulty dial. The recent first answers are scored (Again 0, Hard 0.5, Good 0.8, Easy 1; a slow right
  answer a little less) and compared with a target just under "all Good". Above it, cards predicted harder come
  forward (weaker topics, recall formats); below it, cards predicted easier do (recognition formats).
* related: a miss brings forward the unseen prerequisites of the missed point and the unseen points of its topic.
* hold: a point that builds on a missed one waits until the missed one is answered right again.
* focus: a multiplier per topic from `quick.focus` in the plan config, for what a real mock interview showed weak.

A miss fades: each later right answer after an hour or more halves it, and so do four days. The points still missed
are written to deepen.json; the main plan deals their full cards first (study_plan.py).

The day's number follows what was actually done: more after a finished day, fewer when cards seen again are being
forgotten or the days stay unfinished, never more than the time budget allows.

The work is in planner/ (inputs/quick, decide/quick, apply/quick, report/quick). The cut is made with decks, because AnkiConnect refuses to write a new card's position: the day's cards and every card
already seen sit in the deck itself, the other unseen cards in the sub-deck WAIT, whose preset deals no new cards.
Inside the day Anki deals by import position, which already has every prerequisite before the point built on it.
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from planner.apply.quick import write  # noqa: E402
from planner.decide.quick_day import decided  # noqa: E402
from planner.report.quick import show  # noqa: E402
from trellis.anki import invoke as call  # noqa: E402


def main() -> int:
    apply = "--apply" in sys.argv[1:]
    call("sync")
    decision = decided(call)
    show(write(call, decision) if apply else decision.plan.result)
    if apply:
        call("sync")
    return 0


if __name__ == "__main__":
    sys.exit(main())
