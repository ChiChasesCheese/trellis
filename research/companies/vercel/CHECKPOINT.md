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

## State (2026-12-15, evening)

- Research accepted: COMPANY_BRIEF, catalog/CATALOG.md, SKILL_MAP.md (143 leaves; verified card by card in verify/).
- Cards, each unit writer → independent review (review/) → orchestrator checks → commit: 401 public cards in ai-eng (114),
  ml-system-design (58), vercel (140), sr-craft (18), test-release (7), cdn-content (13), ai-dev (16), system-design (2),
  python (21), code-core (8), low-level-design (4); 6 private narrative cards (local only, 6 `[Chi: …]` placeholders).
- Practice: 8 problems in the kit, two review rounds, verify_suites ALL ACCEPTED. Kit pages: README, 01–04.
- Anki: the new cards were added per domain with `anki_refresh.py --add @<ids>` (lists in sources/local/plan/vercel/add/);
  role track tracks/agent-engineer.yaml + private overlay sources/local/plan/vercel/overlay.yaml → plan.json (672 ids);
  plan config `company` gained {"deck": "0 Vercel", new_per_day 9999} last in the list (so the 19 cards it shares with
  Millennium and LC Project stay there); `company_deck.py --deck "0 Vercel" deal` moved 647 cards; synced.

## Open

- The 2 system-design cards (hi-pt-github-cicd-workflow-12/13) are not in Anki: adding them through `sysdesign` would
  also rewrite 228 existing sysdesign notes that changed elsewhere. Chi decides.
- The narrative domain has no Anki deck, so the 6 behavioural cards are read in the vault.
- After the interview: `company_deck.py --deck "0 Vercel" release`.
