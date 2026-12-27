"""A company sprint deck: the cards one interview needs, from whatever domain holds them, in one daily deck.

    uv run python scripts/company_deck.py deal      # every sprint deck: move its plan's cards in (idempotent)
    uv run python scripts/company_deck.py --deck "7 Cerebras 力扣" status     # one sprint deck (status, release, rename, deal)
    uv run python scripts/company_deck.py status    # per part: cards, new, seen
    uv run python scripts/company_deck.py release   # the interview is over: every card goes back to its home deck
    uv run python scripts/company_deck.py rename "6 AI Infra SDET"   # same cards, scheduling and order, new deck name

The plan usually comes from a role track plus a company overlay (scripts/track_plan.py): to reuse the deck for the next
role, point the overlay at another track (or drop the company sections), rebuild the plan, `rename`, then `deal`.
The rules (plan config `company`, what a plan file is) are in planner/apply/sprint_decks.py.
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from planner.apply import sprint_decks  # noqa: E402
from planner.inputs import config  # noqa: E402


def main(argv: list[str]) -> int:
    name = None   # --deck <name>: which sprint deck a command acts on (default: the first, or all for deal)
    if "--deck" in argv:
        i = argv.index("--deck")
        name = argv[i + 1]
        del argv[i:i + 2]
    cfg = config.load()
    if argv[:1] == ["rename"] and len(argv) == 2:
        return sprint_decks.rename(cfg, name, argv[1])
    if argv[:1] == ["deal"]:
        return sprint_decks.deal_all(cfg) if name is None else sprint_decks.deal(cfg, name)
    commands = {"status": sprint_decks.status, "release": sprint_decks.release}
    if argv[:1] and argv[0] in commands:
        return commands[argv[0]](cfg, name)
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
