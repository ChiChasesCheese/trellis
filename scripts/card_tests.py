"""A test deck written from a learning deck: one choice question per learning card, the card itself on the back.

    uv run python scripts/card_tests.py status <set>                  # how many source cards, how many have a question
    uv run python scripts/card_tests.py todo <set> [--chunk 60] [--start N]   # source cards with no question yet → sources/local/quiz/<set>-todo-NN.md
    uv run python scripts/card_tests.py lint <set> <file.json>        # the importer's checks alone
    uv run python scripts/card_tests.py review <set> NN [--show]      # a chunk's part files against its todo file; merges them when clean
    uv run python scripts/card_tests.py import-ready <set>            # import the verified chunks' questions, in study order, as far as they reach
    uv run python scripts/card_tests.py import <set> <file.json> [--update]   # one file as it is (use --update to rewrite questions already in Anki)
    uv run python scripts/card_tests.py full <set>                    # copy the source cards onto the backs again
    uv run python scripts/card_tests.py chunks <set> [NN <stage>]     # each chunk's stage (written / verifying / verified / imported); set one

Sets (Chi, 2026-11-22: 「lld 也全量更新，ai 相关卡组也是」): `lld` → deck 3 低层设计测验 from 低层设计（LLD）; `ai` → deck AI 测验 from
AI 通识, LLM 推理, AI 应用工程 and ML 与 LLM 系统设计. They follow the algorithm deck 算法模式识别 (scripts/daily_quiz.py) and
share its note types: the front is answered by tapping; the back shows the answer, why, the card's place among its
neighbours (图谱) and the source card in full (原卡), so a miss is learnt on the spot. The source decks keep their cards
for the backs and for reviews and deal no new ones (plan config `caps.zero_under`).

A question is tied to its source card by the card's id; there is one question per card. New cards come in the source
deck's own order. Writers and verifiers: research/agents/card-test-questions.md, research/agents/card-test-verify.md.
Everything written is under sources/local/quiz/ (some source decks are private). The work is in planner/questions/.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from planner.questions import backs, chunks, importing  # noqa: E402
from planner.questions.bank import SETS, source_cards  # noqa: E402


def main() -> int:
    args = sys.argv[1:]
    if len(args) < 2 or args[1] not in SETS or args[1] == "recog":
        print(__doc__)
        return 2
    cmd, kind = args[0], args[1]
    if cmd == "status":
        return chunks.status(kind)
    if cmd == "chunks":
        return chunks.chunks(kind, (args[2], args[3]) if len(args) > 3 else None)
    if cmd == "todo":
        return chunks.todo(kind, int(args[args.index("--chunk") + 1]) if "--chunk" in args else 60,
                           int(args[args.index("--start") + 1]) if "--start" in args else 1)
    if cmd == "import-ready":
        return chunks.import_ready(kind)
    if cmd == "lint":
        return chunks.lint_command(kind, Path(args[2]))
    if cmd == "review":
        return chunks.review(kind, args[2], "--show" in args)
    if cmd == "import":
        return importing.import_sourced(kind, json.loads(Path(args[2]).read_text(encoding="utf-8")), "--update" in args)
    if cmd == "full":
        return backs.refresh_sources(kind, source_cards(kind))
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main())
