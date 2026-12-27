"""Quick deck (碎片速刷): one ten-second card per exam point, in tap-and-check formats, for spare minutes without focus.

    uv run python scripts/quick_deck.py gate [d01 ...]     # check written cards: shape, length, one card per point
    uv run python scripts/quick_deck.py show <chunk> ...   # the cards of a chunk as they stand after the verdicts
    uv run python scripts/quick_deck.py pages <dir>        # static pages of each format, for a phone-size render check
    uv run python scripts/quick_deck.py push [--dry-run] [--unverified]   # update what is in Anki, import what never was
    uv run python scripts/quick_deck.py report [days]      # pace, pass rates against the main deck, the points missed
    uv run python scripts/quick_deck.py tap-export         # the self-graded cards (快问, 找错) in chunks, to be rewritten as choice cards
    uv run python scripts/quick_deck.py tap-gate [t01 ...] # check the rewrites (research/decks/quick/tap/t01.jsonl ...)
    uv run python scripts/quick_deck.py tap-accept t01 ... # accept verified chunks; push then applies them

The work is in planner/quick/ (the checks, the note types and their templates, the push); this file is the command line.

The deck is the breadth pass of the system-design exam points: the heaviest `cards` points, one card each. The day
batches (d01 ...) only divide the writing; what is dealt, in which order and how many a day, is planner/decide/quick.py's. A card tests exactly one point, so a miss names the point to
study in the main deck. Formats are the ones tried in the low-level-design pilot that fit ten seconds: fill-in (cloze),
choice, spot the flaw, question and answer, ordering, matching. Choice and matching only recognise; the main deck holds
the recall cards of the same point.

Since 2026-11-22 the deck is Chi's main way into system design, next to the algorithm deck 算法模式识别, and follows the
same rules (planner/model/backs.py): the back carries the point's source cards under 原卡 (config `quick.full_back`), and
the cards he graded himself (快问, 找错) are rewritten as choice cards, which are machine-checked. A rewrite stays on
its old note, so the history is kept: the QA note type shows options when its Question field holds them.

The authored data is in research/decks/quick/ (git); state and logs stay in sources/local/quick/. The cards are
derived from the system-design deck. Agents write cards following research/sysdesign/QUICK_AGENT.md.
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from planner.apply import quick as dealing  # noqa: E402
from planner.decide.quick_day import decided  # noqa: E402
from planner.inputs import quick as read  # noqa: E402
from planner.quick import gate, preview, push, report, tap  # noqa: E402


def park(call) -> None:
    """Fresh cards after a push: they wait and today's cut stays as dealt; with no day decided yet, the day is decided and dealt now."""
    saved = read.saved_plan()
    if saved:
        dealing.park(call, saved)
    else:
        dealing.write(call, decided(call))


def main() -> int:
    args = sys.argv[1:]
    cmd = args[0] if args else ""
    if cmd == "gate":
        return gate.gate(args[1:])
    if cmd == "show":
        gate.show(args[1:])
    elif cmd == "pages":
        preview.pages(Path(args[1]))
    elif cmd == "push":
        return push.push("--dry-run" in args, "--unverified" not in args, park)
    elif cmd == "report":
        return report.report(int(args[1]) if len(args) > 1 else 7)
    elif cmd == "tap-export":
        return tap.tap_export()
    elif cmd == "tap-gate":
        return tap.tap_gate(args[1:])
    elif cmd == "tap-accept":
        return tap.tap_accept(args[1:])
    else:
        print(__doc__)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
