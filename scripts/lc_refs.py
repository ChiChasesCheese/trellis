"""Every LeetCode problem a card names must be foldable on that card (Chi, 2026-12-02: 「前面提到的题后面必须有示例代码」).

    uv run python scripts/lc_refs.py          # check: learning cards and problem bodies, exit 1 on a gap
    uv run python scripts/lc_refs.py --fix    # append each named problem to the card's list line (titled from its body)

A learning card's 对应题目 line and a problem body's 同模式 line are expanded by the build into folded statement + code
(trellis/render/examples.py `expand_related`). So a problem named anywhere else on the card (code comments, 例子, 要点, 易错点,
追问) must also be on that line, and must have a body in problems/ with code. A name with no body is reported: write the
body (research/agents/lc-learning-cards.md) or drop the name.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from trellis.render.examples import load_related  # noqa: E402

LC = ROOT / "vault/interviews/core/leetcode"
KINDS = ((LC / "tree/cards", "lct-learn-*.md", "对应题目"), (LC / "problems", "*.md", "同模式"))


def gaps(fix: bool) -> int:
    related = load_related(LC / "problems")
    bad = 0
    for folder, glob, label in KINDS:
        for f in sorted(folder.rglob(glob)):
            s = f.read_text(encoding="utf-8")
            q, _, a = s.partition("## A")
            own = {int(x) for x in re.findall(r"LC\s*(\d+)", q[:200])} if label == "同模式" else set()
            m = re.search(rf"^(\*\*{label}。\*\*.*?)([。.]?)$", s, re.M)
            listed = {int(x) for x in re.findall(r"LC\s*(\d+)", m.group(1))} if m else set()
            rest = a.replace(m.group(0), "") if m else a
            miss = [int(x) for x in dict.fromkeys(re.findall(r"LC\s*(\d+)", rest)) if int(x) not in listed | own]
            if not miss:
                continue
            ok, none = [n for n in miss if n in related], [n for n in miss if n not in related]
            rel = f.relative_to(ROOT)
            if none:
                bad += 1
                print(f"{rel}: no body for LC {', '.join(map(str, none))}")
            if ok and fix:
                add = "、".join(related[n][0] for n in ok)
                s = (s[:m.start()] + m.group(1).rstrip() + "、" + add + m.group(2) + s[m.end():]) if m \
                    else s.rstrip("\n") + f"\n\n**{label}。** {add}\n"
                f.write_text(s, encoding="utf-8")
                print(f"{rel}: + {add}")
            elif ok:
                bad += 1
                print(f"{rel}: not on the {label} line: LC {', '.join(map(str, ok))}")
    print("ok" if not bad else f"{bad} card(s) to fix")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(gaps("--fix" in sys.argv))
