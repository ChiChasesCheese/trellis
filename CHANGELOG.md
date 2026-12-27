# Changelog

## The back end in layers (2026-12-27)

What it does stays the same; how it is written does not. Numbers and failed runs: [docs/runs](docs/runs/README.md). Reasons: ADR 0022 to 0024.

- **One direction.** `scripts/` call `planner/`, `planner/` calls `trellis/`, never back. No import cycles, one client for AnkiConnect. A test reads the imports.
- **The planner is a package** (`planner/`): it reads, decides, then writes. `study_plan.py` went from 1,443 lines to about 140. A failure while deciding leaves Anki and every file as they were, and a card's home deck
  is written down before the card moves.
- **The command line and the card renderer** are one module per job (`trellis/cli/`, `trellis/render/`); styles and templates are `.css`, `.js` and `.html` files.
- **Gone:** the decks 今日计划, 今日算法, 今日低层设计 and 每日测验 with their code, `quick_deck.py select`, four scripts nothing used.
- **Changed on purpose:** `study_plan.py daily` exits with 1 when one of the jobs after the plan failed (it said 0); a card with broken YAML is one line naming the file, not a traceback;
  `daily_quiz.py` needs `--set recog` for `settle` and `score`.
- **Tests:** 543 → 794, on Python 3.10, 3.12 and 3.14.
- **New:** a company's coding round as a branch of its sprint deck (`company_branch.py`); an example subject to try (`examples/http-caching`); a build that fails when a written requirement has no test.

## Trellis 1.0 — the study system (2026-11-15)

The engine's v1.x tags cover building and pushing decks. 1.0 is the system built on top of it. It decides what Chi
studies each day, keeps one source for every piece of content, and preps a whole interview loop end to end. The
overview is in `docs/explanation/study-system.md`.

- **One card per LeetCode problem.**
  - 819 bodies, each with exactly one card on the 0x3F knowledge tree. Our own leaves cover what his lists miss.
  - Lists, companies, 已做过 and 必读 are tags (`lc_tags.py`); views are built by `lc_view.py`.
  - The copy decks are gone. LeetCode Tops became **Under the Hood**: algorithm material that is not a problem.
- **Design questions as the target** (`deep_dive.py`). One question a day, with:
  - its foundations (every exam point it needs, prerequisites first);
  - mock-interview fixes (`mock_fix.py`);
  - 完整答案 with a diagram on every card, written ahead each day for the next question.
- **Interview sprints.**
  - Role tracks (`tracks/`: AI-infra SDET, inference infra, inference deployment) plus a company overlay.
  - The overlay is borrowed into a sprint deck (`company_deck.py`, several decks, `rename`, `release`).
  - Plan order is enforced with `reposition_new.py`. Track maps come from `knowledge_tree.py --track`.
- **New domains:** test-release, llm-inference (from zero), ml-system-design, plus the Cerebras kit and deck.
- **Pictures.**
  - A ≥25% diagram floor (`diagram_share.py`), with backfill each night (`diagram_queue.py`).
  - Bare `<svg>` blocks render in Obsidian and Anki alike.
- **Chinese everywhere.** English-source decks with translations set `show: zh`. AI material starts from zero.
- **Card notes live.** Note / NoteAnswer on every note type; questions typed on the phone are answered nightly.
- **Privacy.** Public by default; NDA material and employer internals stay local.
