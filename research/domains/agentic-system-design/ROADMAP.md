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
- [ ] 3. **Chi reviews the 11 samples.** Nothing below starts before that.
- [ ] 4. Detail cards for the "New here" column only (estimate 25–30). A leaf that another domain covers gets a link, not a card.
- [ ] 5. A study route in `tracks/` that borrows the existing cards after each overview (see `tracks/agent-engineer.yaml`).
- [ ] 6. Ask Chi: move the `agents.*` branch out of `ml-system-design` into this domain? Card ids must not change.
- [ ] 7. Into Anki, on chi-mini, with `scripts/anki_refresh.py --add asd- agentic-system-design`, then `anki-align`.
      Ask Chi first how much of the daily new-card budget it gets (`scripts/daily_cap.py`).

Order of study: framework → support → code review → incident → personal assistant, each concept just before the first
problem that needs it.

## Card rules for this domain

On top of `proposals/WRITING_RULES.md` and the deck rules in `AGENTS.md`:

1. **The question carries everything.** It gives a concrete scenario, defines any term it uses, and numbers exactly what to
   recall. If a reader has to guess what is being tested, the question is wrong. Targets and numbers go in the question.
2. **Tree first.** One tree of the complete categories. The card title is its root, so the diagram starts one level below;
   three drawn levels are unreadable on a phone.
3. **Then only what the tree cannot show:** mechanism, trade-off, number, failure. Numbered to match the question.
4. Options go from simple to strong, each with what it fixes and what it costs.
5. Only claims the article or a primary source supports. Recompute every number. State assumed prices as assumptions.
6. End with `深挖`: two to four links to existing cards.
7. No sources, process talk or filler on a card.

The overview is one card per article (map, options and when-to-use together), not the three used in system-design; it runs
over that deck's 350-character limit. Chi's review of the samples decides whether to keep or split it.
`plain_style.py` fails these cards only for `flowchart LR` and node count, as it does every overview map.

## Where things live and how they sync

Checked on 2026-12-26; mechanism in `docs/how-to/obsidian-sync.md`.

- GitHub `main` is the source of truth for skeleton, cards and docs. chi-mini pulls it.
- **Clippings and their images are not in git** (gitignored: a commercial site, a public repo). They exist only in Obsidian
  Sync, on chi-mini and on the MacBook. 113 files, identical on both machines by checksum.
