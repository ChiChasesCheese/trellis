"""Recognition questions of a domain: several small choice questions per framework card.

    uv run python scripts/recog_bank.py <domain> lint [name ...]      # check the files (all, or context, support, ...)
    uv run python scripts/recog_bank.py <domain> import [name ...]    # dry run: what would be added or changed in Anki
    uv run python scripts/recog_bank.py <domain> import --apply       # do it (where Anki runs), then sync

Import is safe to repeat: a question is found by its tag `id::<id>`; new ones are added in file order, changed ones have only
their fields rewritten, so scheduling and Chi's Note stay. It deletes nothing. The framework cards must be in Anki first
(scripts/anki_refresh.py --add): the back copies the framework card from there, without its 深挖 part.

Files: research/domains/<domain>/recog/<name>.json, a list of questions with the right option first.
Rules for writers: research/domains/<domain>/RECOG_AGENT.md. The work is in planner/questions/framework.py.
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from planner.questions import framework  # noqa: E402


def main() -> int:
    args = [a for a in sys.argv[1:] if a != "--apply"]
    if len(args) < 2 or args[1] not in ("lint", "import"):
        print(__doc__)
        return 2
    domain, command, names = args[0], args[1], args[2:]
    bank = framework.load(domain, names)
    bad = framework.lint(domain, bank)
    print("\n".join(bad) or f"{sum(map(len, bank.values()))} questions in {len(bank)} file(s) pass")
    if bad:
        return 1
    return framework.push(domain, bank, "--apply" in sys.argv) if command == "import" else 0


if __name__ == "__main__":
    sys.exit(main())
