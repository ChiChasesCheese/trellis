"""Recognition questions: one per LeetCode problem, in the deck 2 算法模式识别.

    uv run python scripts/daily_quiz.py todo [--n 60] [--chunk 100]  # 模式识别: the next tree problems with no question yet, in plan order
    uv run python scripts/daily_quiz.py import <file> --set recog    # one recognition question per LeetCode problem, in its own deck;
    uv run python scripts/daily_quiz.py full                         # the back carries the problem's own card (re-copied from the tree)
    uv run python scripts/daily_quiz.py settle --set recog           # answered questions: record the result (first answer = result)
    uv run python scripts/daily_quiz.py score --set recog            # recognised / missed per problem
    uv run python scripts/daily_quiz.py learn                        # leaf learning cards for the coming problems → sub-deck 1 学习卡
    uv run python scripts/daily_quiz.py lint <file> [--set recog]    # the importer's checks alone; `import … --update` rewrites known questions

模式识别 is the algorithm deck (Chi, 2026-11-21: it replaces 今日算法). Front: the problem and "which approach?". Back: the
answer, why, then the problem's whole tree card (statement, solution, pitfalls), so a miss is learnt on the spot and
Anki's own schedule brings it back. Its notes use the models Trellis Recog Choice / Multi: the quick-choice templates
plus a field `Full`. New cards come in plan order (core problems first, one per leaf a round), shuffled within the day.

The daily quiz (每日测验) was retired on 2026-11-22 (Chi): its picker, its deck and its 考察题 recap decks are gone (ADR 0023).
The work is in planner/questions/; the two other test sets (低层设计测验, AI 测验) are scripts/card_tests.py.
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import lc_tree  # noqa: E402
from planner.questions import backs, chunks, importing, learning, settle  # noqa: E402


def main() -> int:
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return 2
    kind = args[args.index("--set") + 1] if "--set" in args else ""
    if args[0] in ("import", "lint", "settle", "score") and kind != "recog":  # `todo`, `full` and `learn` are the algorithm deck's alone
        print("give --set, one of ['recog']")
        return 2
    if args[0] == "todo":
        return chunks.recog_todo(int(args[args.index("--n") + 1]) if "--n" in args else 60, lc_tree.for_questions(),
                                 int(args[args.index("--chunk") + 1]) if "--chunk" in args else 0)
    if args[0] == "full":
        return backs.refresh_recog(lc_tree.for_questions())
    if args[0] == "learn":
        return learning.deal_learn(lc_tree.for_questions())
    if args[0] in ("import", "lint"):
        only_lint = args[0] == "lint"   # the lint alone needs no tree
        return importing.import_recog(Path(args[1]), None if only_lint else lc_tree.for_questions(), update="--update" in args, only_lint=only_lint)
    if args[0] == "settle":
        return settle.settle()
    if args[0] == "score":
        return settle.score()
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main())
