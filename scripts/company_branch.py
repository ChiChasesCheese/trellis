"""One company's coding round as a branch of a LeetCode sprint deck: its pattern cards, its problems folded into them.

    uv run python scripts/company_branch.py <key> check            # problems with no body or no pattern card
    uv run python scripts/company_branch.py <key> build            # write the branch's plan (moves nothing)
    uv run python scripts/company_branch.py <key> deal             # build, move the cards, badges, folded problems
    uv run python scripts/company_branch.py <key> status
    uv run python scripts/company_branch.py <key> release          # the interview is over: everything goes back

The pattern cards a company's questions need move out of the deck's `00 模式卡` into the company's branch, and the real questions go
*into those cards*, not beside them (Chi, 2026-12-27). The same cards, so reviews stay; every other card of the host deck stays.

Everything about the company lives in one local file, `sources/local/plan/branches/<key>.json`:

    {"host": "<sprint deck in config `company`>", "label": "03 X coding", "mark": "X",
     "asked": [{"lc": 20, "note": "全栈 2025-01"}, …],   most likely first
     "first": 13,                                        the pattern cards of the first 13 get the badge `X 先做`
     "guess": [{"lc": 208}, …],                          inferred, never reported: folded and badged as such
     "own":   {"patterns": ["<card id>"], "asked": ["<card id>", …]}}   cards written for this company (a private domain)

The rules are in planner/model/branch.py, the writes in planner/apply/branches.py. The order of new cards inside a sub-deck is their own
position, which only scripts/reposition_new.py can write, with desktop Anki closed; `deal` prints the command.

Another company: write its file, run `check`, write the bodies and pattern cards it reports missing, `deal`.
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT))
import lc_tags  # noqa: E402
import lc_tree  # noqa: E402
from planner.apply import branches  # noqa: E402
from planner.inputs import config, files, sources  # noqa: E402
from planner.model import branch  # noqa: E402
from planner.model.backs import lc_number  # noqa: E402
from planner.questions import bank  # noqa: E402
from trellis.render.examples import EXTRA_RELATED  # noqa: E402

LEARN = ROOT / "vault/interviews/core/leetcode/tree/cards"
COMMANDS = ("check", "build", "deal", "status", "release")


def known(cards: dict[str, str]) -> branch.Known:
    leaf: dict[str, str] = {}
    for leaves in lc_tree.for_questions().lists:
        for x in leaves:
            for slug in x.problems:
                leaf.setdefault(slug, x.card)
    questions: dict[int, tuple[str, int | None]] = {}
    for q in bank.records(bank.SETS["recog"].questions):
        questions.setdefault(int(lc_number(q.get("title", "")) or 0), (q["id"], int(q["note"]) if q.get("note") else None))
    return branch.Known(lc_tags.numbers(), {c["slug"] for c in sources.tree_cards().values()}, leaf, set(cards), questions)


def main() -> int:
    if len(sys.argv) != 3 or sys.argv[2] not in COMMANDS:
        print(__doc__)
        return 2
    key, command = sys.argv[1:]
    spec = files.branch(key)
    if spec is None:
        raise SystemExit(f"no {config.BRANCHES / key}.json")
    if command == "status":
        for deck, (n, seen) in branches.status(spec).items():
            print(f"{deck}\t{n} cards\t{seen} seen")
        return 0
    if command == "release":
        print(f"{branches.release(key, spec)} notes unmarked; now run: anki_refresh.py leetcode-tree")
        return 0

    cards = {p.stem: p.read_text(encoding="utf-8") for p in LEARN.rglob("lct-learn-*.md")}
    probs = branch.problems(spec, known(cards))
    if command == "check":
        for p in probs:
            if missing := branch.gaps(p):
                print(f"LC {p.lc} {p.slug or ''}: {', '.join(missing)}")
    plan = branch.plan_of(spec, probs)
    branches.write(branches.plan_file(key), plan)
    print("; ".join(f"{part['label']}: {len(part['ids'])}" for part in plan), "| asked", sum(p.kind == "asked" for p in probs),
          "guess", sum(p.kind == "guess" for p in probs))
    if command != "deal":
        return 0

    public = files.extra_related(EXTRA_RELATED)
    shown = {card: branch.listed(text) | {n for _, numbers in public.get(card, []) for n in numbers} for card, text in cards.items()}
    groups = branch.folded(spec, probs, shown)
    print(f"{branches.deal(key, spec, probs, groups)} badges; problems folded into {len(groups)} pattern cards")
    print("now run: anki_refresh.py leetcode-tree (the folded problems)\n"
          "optional, desktop Anki closed and backed up, for the order inside each sub-deck:\n"
          f"  reposition_new.py <collection.anki2> {branches.plan_file(key).relative_to(ROOT)} \"{spec['host']}::{spec['label']}\"")
    return 0


if __name__ == "__main__":
    sys.exit(main())
