# Agentic 系统设计 · roadmap and state

Read this first before touching the domain. Update "State" and "Next action" when a phase moves.

## Goal

Chi is preparing for the agentic system design interview (designing a product around an LLM that chooses its own next
action) and wants it studied first, ahead of the other domains. Study path, set by Chi on 2026-12-26:

1. Read the 11 articles, in Obsidian.
2. Recap in Anki.
3. Go deeper through related cards that already exist in other domains.

## Decisions

| Decision | By | Why |
|---|---|---|
| Its own domain, never filed under `ml-system-design` | Chi | ML system design is data, features and training; mixing the two confuses both |
| Existing cards are linked or borrowed, never copied | repo rule | Card history lives with the card id (ADR 0016) |
| New cards only for what other domains lack | proposed | Most of the course is already covered (estimate from reading, about 85–90%) |
| No cards for trivial or well-known parts | Chi | Succinct, to the point |
| Two kinds of card, kept apart: framework cards and recognition cards | Chi, 2026-12-26 | One builds the whole picture, the other tests one point fast; mixed, a half-right answer has no honest grade |
| Deep dives open in place on the card | Chi, 2026-12-26 | Jumping between cards is clumsy in Anki |
| Samples first; no bulk until Chi approves them | Chi | |

## Map: article → node → what already exists

Articles: `vault/domains/agentic-system-design/clippings/hi-agentic-NN-*.md`.

| NN | Article | Node | Existing depth | New here |
|---|---|---|---|---|
| 01 | Introduction | `round.scope` | — | the five things probed |
| 02 | Delivery framework | `round.delivery` | — | the six timed steps |
| 03 | LLM fundamentals | `concepts.llm` | `ai-eng` t06, t07; `llm-inference` | almost nothing |
| 04 | Context engineering | `concepts.context` | `ai-eng` t04, t07 | preload or look up; cost of an edited prefix |
| 05 | Agents and harnesses | `concepts.harness` | `ai-eng` t04, t06 | almost nothing |
| 06 | RAG | `concepts.rag` | `ai-eng` t03; `ai-interview` t04 | almost nothing |
| 07 | Evals | `concepts.evals` | `ai-eng` t05; `ai-interview` t05 | almost nothing |
| 08 | Code review bot | `problems.code-review` | `ml-system-design:agents.code-review` | reusable code graph; before/after test |
| 09 | Support agent | `problems.support` | `ml-system-design:agents.support` | check-then-issue refund; independent judge |
| 10 | Personal assistant | `problems.assistant` | memory, credential and approval cards in `ai-eng` | the whole problem |
| 11 | Incident investigation | `problems.incident` | `ml-system-design:agents.investigation` | dependency graph; notes from past incidents |

## Phases

- [x] 1. Archive the 11 articles with their images.
- [x] 2. Skeleton (`skeleton/agentic-system-design.yaml`) and one sample overview card per article (`asd-ov-*`).
- [ ] 3. **Chi reviews the samples:** 11 framework cards and 16 recognition questions (`recog/context.json`, `recog/support.json`).
      Nothing below starts before that.
- [ ] 4. Recognition questions for the other nine articles, about 8 each, fewer where there is less to decide. Each batch gets a
      writer, then a verifier. A detail card only where a "New here" point does not fit its framework card.
- [ ] 5. A study route in `tracks/` that borrows the existing cards after each overview (see `tracks/agent-engineer.yaml`).
- [ ] 6. Ask Chi: move the `agents.*` branch out of `ml-system-design` into this domain? Card ids must not change.
- [ ] 7. Into Anki, on chi-mini, with `scripts/anki_refresh.py --add asd- agentic-system-design`, then `anki-align`.
      Ask Chi first how much of the daily new-card budget it gets (`scripts/daily_cap.py`).

Order of study: framework → support → code review → incident → personal assistant, each concept just before the first
problem that needs it.

## Two kinds of card

| | Framework card (`asd-ov-*`) | Recognition card (`asd-q-<topic>-NN`) |
|---|---|---|
| Job | the complete picture of one article, self-inclusive | one small point, answered in seconds |
| Front | scenario and numbered prompts | scenario, one question, 3 options, tapped |
| Back | tree, mechanisms, numbers, costs, pitfalls, then 深挖 | the point, why, and the framework card folded in |
| Grade | recited, self-graded | the tap decides |
| Lives in | `vault/domains/agentic-system-design/cards/` | `research/domains/agentic-system-design/recog/*.json`, right option first |
| Deck (planned) | `1 框架` | `2 识别` |

Recognition questions follow `research/agents/card-test-questions.md` (same limits and lint: `daily_quiz.lint_file`), except
that one framework card has several. Every decision, trade-off and pitfall on a framework card is a candidate; a definition is
not. The title must not give the answer away. The importer into Anki is not written yet (phase 7).

## Card rules for framework cards

On top of `proposals/WRITING_RULES.md` and the deck rules in `AGENTS.md`:

1. **The question carries everything.** It gives a concrete scenario, defines any term it uses, and numbers exactly what to
   recall. If a reader has to guess what is being tested, the question is wrong. Targets and numbers go in the question.
2. **Tree first.** One tree of the complete categories. The card title is its root, so the diagram starts one level below;
   three drawn levels are unreadable on a phone.
3. **Then only what the tree cannot show:** mechanism, trade-off, number, failure. Numbered to match the question.
4. Options go from simple to strong, each with what it fixes and what it costs.
5. Only claims the article or a primary source supports. Recompute every number. State assumed prices as assumptions.
6. End with a line of links only: `**深挖。** [[card id|label]] · [[card id|label]]`, two to four existing cards. The build folds
   each named card out in place, from any domain (`trellis/build.py`, `_deep_dive`); an unknown id stops the build.
7. No sources, process talk or filler on a card.

The overview is one card per article (map, options and when-to-use together), not the three used in system-design; it runs
over that deck's 350-character limit. It stays whole: the small points go to recognition cards.
`plain_style.py` fails these cards only for `flowchart LR` and node count, as it does every overview map.

## Where things live and how they sync

Checked on 2026-12-26; mechanism in `docs/how-to/obsidian-sync.md`.

- GitHub `main` is the source of truth for skeleton, cards and docs. chi-mini pulls it.
- **Clippings and their images are not in git** (gitignored: a commercial site, a public repo). They exist only in Obsidian
  Sync, on chi-mini and on the MacBook. 113 files, identical on both machines by checksum.
