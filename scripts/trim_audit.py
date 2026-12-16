"""After a trim pass: list the numbers that vanished from each edited card's answer.

    uv run python scripts/trim_audit.py [--base REF] [--lines] <card.md | @list.txt> ...
    uv run python scripts/trim_audit.py --length [--base REF] <card.md | @list.txt> ...

A trimmed card that lost a number often lost a fact with it (a limit, a vendor figure, a worked estimate). For every
card that differs from REF (default HEAD), it prints the numbers of two or more digits that the answer had at REF and no
longer has; `--lines` also prints the old answer lines that held them, so the orchestrator can decide in one read
whether each was a fact (restore it) or a restated step whose result is still on the card (leave it out). A number
written differently after the edit (1,000,000 → 一百万) shows up too: that is the expected noise. The `出处` fold is not
counted. Exit code 0 always: this is a review aid, not a gate.

`--length` reports length instead, with `card_len.py`'s measure (CJK characters of the answer as the learner reads it):
total and median at REF and now, every card over 700, and every card that got longer than it was at REF.
"""
from __future__ import annotations

import argparse
import re
import statistics
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from card_len import measure  # noqa: E402  the same count the 700 gate uses


def cjk(text: str) -> int:
    with tempfile.NamedTemporaryFile("w", suffix=".md", encoding="utf-8", delete=False) as f:
        f.write(text)
    try:
        return measure(Path(f.name))[1]
    finally:
        Path(f.name).unlink()


def length_report(cards: list[Path], base: str) -> None:
    before, after, longer, over = [], [], [], []
    for full in cards:
        rel = full.relative_to(ROOT).as_posix()
        old = subprocess.run(["git", "show", f"{base}:{rel}"], cwd=ROOT, capture_output=True, text=True)
        if old.returncode != 0 or not full.exists():
            continue
        b, a = cjk(old.stdout), cjk(full.read_text(encoding="utf-8"))
        before.append(b); after.append(a)
        if a > b:
            longer.append(f"{full.stem} {b}->{a}")
        if a > 700:
            over.append(f"{full.stem} {a}")
    if not before:
        print("no cards"); return
    print(f"cards {len(before)}: total {sum(before)} -> {sum(after)}, median {statistics.median(before)} -> "
          f"{statistics.median(after)}, over 700: {len(over)}, longer than at {base}: {len(longer)}")
    for line in over:
        print(f"  over 700: {line}")
    for line in longer:
        print(f"  longer:   {line}")


NUM = re.compile(r"\d[\d,_.]*\d%?|\d%?")


def answer(text: str) -> str:
    a = text.split("## A", 1)[-1]
    return re.sub(r"<details.*?</details>", "", a, flags=re.S)


def numbers(text: str) -> Counter:
    return Counter(n.rstrip(".,") for n in NUM.findall(text))


def paths(args: list[str]) -> list[Path]:
    out: list[Path] = []
    for a in args:
        if a.startswith("@"):
            out += [Path(x) for x in Path(a[1:]).read_text().split()]
        else:
            out.append(Path(a))
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("cards", nargs="+", help="card files, or @file listing them")
    ap.add_argument("--base", default="HEAD", help="git ref the answers are compared with (default HEAD)")
    ap.add_argument("--lines", action="store_true", help="print the old lines that held the lost numbers")
    ap.add_argument("--length", action="store_true", help="report answer length at --base and now instead")
    a = ap.parse_args()
    if a.length:
        length_report([p if p.is_absolute() else ROOT / p for p in paths(a.cards)], a.base)
        return 0
    edited = flagged = 0
    for p in paths(a.cards):
        full = p if p.is_absolute() else ROOT / p
        rel = full.relative_to(ROOT).as_posix()
        old = subprocess.run(["git", "show", f"{a.base}:{rel}"], cwd=ROOT, capture_output=True, text=True)
        if old.returncode != 0 or not full.exists():
            continue
        new = full.read_text(encoding="utf-8")
        if new == old.stdout:
            continue
        edited += 1
        lost = {k for k in numbers(answer(old.stdout)) - numbers(answer(new)) if len(k.rstrip("%")) >= 2}
        if not lost:
            continue
        flagged += 1
        print(f"{full.stem}: {', '.join(sorted(lost))}")
        if a.lines:
            for line in answer(old.stdout).splitlines():
                if any(re.search(rf"(?<![\d.,]){re.escape(n)}(?![\d%])", line) for n in lost):
                    print("    " + line.strip()[:400])
    print(f"-- {edited} edited card(s), {flagged} lost a number of two or more digits")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
