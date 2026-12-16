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

## State (2026-12-15, night)

- Research accepted: COMPANY_BRIEF, catalog/CATALOG.md, SKILL_MAP.md (143 leaves; verified card by card in verify/).
- Cards, each unit writer → independent review (review/) → orchestrator checks → commit: 407 public cards in ai-eng (114),
  ml-system-design (58), vercel (146), sr-craft (18), test-release (7), cdn-content (13), ai-dev (16), system-design (2),
  python (21), code-core (8), low-level-design (4); 6 private narrative cards (local only; placeholders filled at Chi's
  word, "write your standard answer").
- Core part (Chi: "第一性原理让我尽快掌握岗位核心"): 6 cards `vcl-core-*` (the job in one line, its hard constraints, the
  investigation, the code review, the rounds, the trade-offs), the README's opening section, first slide in the Atlas
  present mode, and the deck's first sub-deck `01 …::00 岗位核心` (track_plan `first: 0`, so no dealt sub-deck was renamed).
- Readability pass over all 407 cards (research/agents/vercel-trim.md; the second half needed the "Second pass" rules):
  214,953 → 183,932 CJK characters (−14.4%), none over 700; every lost number checked with `scripts/trim_audit.py`.
- Diagrams: all 227 fit a phone with no badly wrapped label (`node scripts/diagram_width.cjs`, ≤ 460 px; brief
  research/agents/phone-diagrams.md). The check draws with the Atlas's own mermaid, layout, font and page language, so its
  widths are the Atlas's to the pixel. The Atlas renders cards like Anki: mermaid labels with `<br/>` draw (they failed
  site-wide), bold next to CJK punctuation renders, sequence diagrams have a phone layout
  (atlas/app/src/diagram-layout.json). The Anki build draws every sequence diagram with the same layout file (mermaid-cli
  `-c`; a directive in the diagram still overrides it): Vercel-set sequence diagrams went from 0.51× median on a phone
  to 1.0× (min 0.78), with no label on a step number (boxMargin 22). The code-core cards' Chinese side now carries the
  English side's diagram and code (it said "代码与英文版相同"); two cdn-content cards likewise.
- Practice: 8 problems in the kit, two review rounds, verify_suites ALL ACCEPTED. Kit pages: README, 01–04.
- Anki: cards added per domain with `anki_refresh.py --add @<ids>` (lists in sources/local/plan/vercel/add/), edits pushed
  with `anki_refresh.py <domain>` (a dry run first must show only the edited cards); role track tracks/agent-engineer.yaml
  + private overlay sources/local/plan/vercel/overlay.yaml (written by tools/make_track.py) → plan.json (142 parts, 680
  ids); plan config `company` has {"deck": "0 Vercel", new_per_day 9999} last (cards it shares with Millennium and LC
  Project stay there) and `caps.total` 30147; `company_deck.py --deck "0 Vercel" deal`: 657 cards, the 6 narrative ids
  not in Anki by design. The 2 CI/CD system-design cards were added through `sysdesign` (Chi, 2026-12-15).

## Open

- The narrative domain has no Anki deck (deleted at Chi's request, 2026-11-14), so the 6 behavioural cards are read in
  the vault on this machine only; Chi decides whether they go into 0 Vercel.
- CI `check` (209 narrative ids gone from the public tree) and `wikilinks` (517 links into private notes) fail since the
  narrative cards went private; not caused by the Vercel work.
- After the interview: `company_deck.py --deck "0 Vercel" release`.
- Outside the Vercel set, 841 of the vault's 2,963 diagrams scroll sideways on a phone or wrap a label badly
  (`node scripts/diagram_width.cjs vault`, 2026-12-15; most in system-design). Same moves, same brief, when Chi wants it.
- Other decks' sequence diagrams take the new Anki layout when their domain is next refreshed.
