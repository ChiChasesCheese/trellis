# Vercel — checkpoint

## Scope (Chi, 2026-12-15)

- Role: **Software Engineer, Vercel Agent** (NYC hybrid) only. JD: `catalog/raw/official_jd.md`.
- Prepare at the senior bar the JD states; the level question is not raised with the recruiter.
- One week of preparation first (4+ hours a day), then book the exploratory chat. No reply to the recruiter yet.
- Coding in **Python**; TypeScript is not drilled.
- Round types to prepare: **practical coding** (build an agent / tool loop, not LeetCode-first), **system design**
  (agent systems on Vercel-like infrastructure), **product sense** (what makes an AI interaction good).
  Behavioural is not a focus.
- Knowledge goes into the domain its subject belongs to (ai-eng, sysdesign, code-core, …), following each domain's tree.
  Company-only content goes into a `vercel` domain. For the sprint everything is dealt into one Vercel deck
  through an overlay (the Cerebras pattern: `overlay.yaml` → `scripts/track_plan.py` → `scripts/company_deck.py deal`).
- Cards are written in bulk and imported straight into Anki (no sample round). No portfolio project.

## State

- 2026-12-15: JD saved; GitHub sweep (no Vercel-specific repo). Phase 1 research accepted after review and spot checks:
  `COMPANY_BRIEF.md` + `catalog/raw/company.md` (company, products, platform lifecycle), `catalog/CATALOG.md` (22 question
  families; the Agent team's loop is not public), `SKILL_MAP.md` (143 leaves).
- Coverage verified card by card (`VERIFY_TASK.md`, `verify/group1.json`, `verify/group2.json`): 34 covered, 84 thin,
  25 missing. Homes in `tools/data7.py`; new nodes added by `tools/add_nodes.py` (ai-eng sandbox children, t03, t05, t12;
  ml-system-design `agents`; sr-craft t05; test-release; new `skeleton/vercel.yaml`).
- Card writing (`CARDS_TASK.md`, lists `cards/<unit>.md`), each unit = writer → independent review (`CARDS_VERIFY.md`,
  reports in `review/`) → orchestrator spot checks → commit with `trellis ids --update`:
  - committed: ai-eng-agent (29), design (58), vercel stack (45), ai-eng-sandbox (25), vercel agent + role (49).
  - written, under review: ai-eng-rest (60, review `review/ai-eng-rest.md` in progress).
  - being written: ops (incident method, builds, DNS, code-review practice).
  - not started: coding (python / code-core / low-level-design cards), vercel-platform, narrative (private).
- Practice (`PRACTICE_TASK.md`): 01–08 committed and accepted by verify_suites; independent review `review/practice.md`
  (7 wrong, 30 unclear): 01–04 being fixed by their writer; 05–08 fixes not started.
- Vercel facts moved out of general cards: `cards/routed.md` (sandbox ones already added to vercel stack.sandbox).

## Next

Each unit: review the cards (re-derive facts, check every listed point is taught), a verifier pass, commit. Then the
runnable Python practice set in `vault/interviews/companies/vercel/practice/`, the kit pages (README, loop guide,
technical rounds), the overlay and sprint deck (ask Chi before creating the Anki deck), import.
