# Task: derived decks get their source in git and a link back to their cards (B4 + B6)

Chi (2026-11-28): one source of truth, in git; a derived deck may look however it likes in Anki as long as every note
can be traced to the vault card it is built on. LC Project and all system-design and LeetCode material are public now.

Derived decks and where their data lives today (all gitignored under `sources/local/`):
- 碎片速刷 (`scripts/quick_deck.py`, `scripts/quick_plan.py`): `sources/local/quick/` — cards carry `based_on` vault ids.
- 2 算法模式识别 (`scripts/daily_quiz.py --set recog`): question records (`planner/questions/bank.py`: `SETS["recog"]`, `authored`); a note
  has no source id, only the LC number in its title; the tree card is `lct-<slug>`.
- 3 低层设计测验 / AI 测验 (`scripts/card_tests.py`): `sources/local/quiz/` — `<tag>-sha1(source id)[:10]`.
- LC Project quick cards (`scripts/lcp_quick.py`, `scripts/lcp_plan.py`, `proposals/lld/LCP_QUICK_AGENT.md`):
  `sources/local/lc-project/quick/{points,cards,verify}/` — 31 projects; Anki home `低层设计（LLD）::28 LeetCode
  Project（实战项目）`, view deck `8 LC Project` (≈2,148 notes with `lcpq.*` ids and no vault file).

Do:
1. Move each deck's authored data (the question/card records, points, verdicts — not caches, logs, plans or anything
   with personal review data) to a tracked home `research/decks/<deck>/` (`quick`, `recog`, `lld-test`, `ai-test`,
   `lc-project`), keep the file formats, and point the scripts at it (one constant per script; keep an env override).
   Run `python3 scripts/private_guard.py scan`-style checks on the new files before staging (import its pattern; never
   print a term). Files the guard refuses stay local and are listed.
2. Traceability tag: every derived note gets `from::<vault card id>` (one tag per source card; several if a question
   is built on several). Build it into the generators so new notes get it, and write a one-off backfill that adds the
   tags through AnkiConnect `addTags` only (batch, retry on "Collection lifecycle operation is active"). For recog use
   the LC number → `lct-<slug>` mapping the tree already has; for LC Project quick cards use their project's vault
   cards/problem (`vault/domains/low-level-design/problems/lcp-*`, cards under `cards/lcproject/`) — find how
   `lcp_quick.py` relates points to leaves and pick the closest vault card id; say where no card fits.
   Do NOT use the `src::` prefix: `trellis/build.py` already uses `src::<corpus>` for provenance.
3. Snapshot: `trellis/snapshot.py` counts a card as studied when a note tagged `from::<card id>` has been reviewed
   (replace or extend `TEST_SETS`; keep the sha1 rule working for old LLD/AI notes). Tests.
4. Report coverage: for each derived deck, notes total / with `from::` / unmatched, measured after an AnkiConnect sync.

Rules: Anki writes are `addTags` only (no deletes, no field edits, no deck moves). Do not commit or push. Do not spawn
agents. Other agents own `trellis/export.py`, `trellis/atlas*.py`, `atlas/`, `research/sysdesign/`,
`vault/domains/system-design/` — do not edit those; `trellis/snapshot.py` is shared: change only the counting of test
and derived notes, keep the rest. Report files moved, tag coverage per deck, test count, and anything left local.
