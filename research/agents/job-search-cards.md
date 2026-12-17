# Job-search cards: four layers, cards first (Chi, 2026-12-16)

Every interview stage is prepared as Anki cards, not as notes. Cards live in domains, and the sprint deck
`6 面试冲刺` borrows them (`scripts/company_deck.py`, plan in `sources/local/plan/interview-sprint/plan.json`).
When a loop ends, `release` sends the cards home and the knowledge stays.

| Layer | Domain | Public? | What goes in |
|---|---|---|---|
| ① Screening scripts | `private-job-search` → `screen.*` | private | pitch, why leaving, visa, comp, logistics, close, how to read a JD |
| ② Evidence by skill | `private-job-search` → `evidence.*` | private | one card per résumé claim, "asked about X → say this, this number, story Sn"; tagged `skill::<name>` |
| ③ Industry | `industries` | public | per industry: value chain, core terms, where software matters, `<industry>.players.<co>` for each company researched |
| ④ JD match | `private-job-search` → `match.<co-role>` | private | what the team does, JD line → evidence card, gaps, design sketch, questions; a second card for keywords |

## A new company, step by step

1. Read the JD and the invite. Find the industry: add the company under `<industry>.players` (a new
   industry branch if none fits). Put general facts you learned into the industry leaves, not into the company card.
2. Run `uv run python scripts/jd_match.py <JD url | file>`: each JD line → `skill::` tags (patterns in
   `research/agents/jd_skills.yaml`) → evidence cards, plus the gaps. Map each JD requirement to `skill::` tags. If a requirement has no evidence card, that is a gap: write the
   evidence card if Chi has the experience, otherwise put the honest gap line on the match card.
3. Write the `match.<co-role>` leaf: one match card, one keyword card.
4. Add a part to `plan.json`, ordered by interview time, then run `company_deck.py --deck "6 面试冲刺" deal`.
5. Push with `scripts/anki_refresh.py --add <prefix> <domain>` (never `anki-push`).

## Rules

- Facts about a company come with a source and the date read (folded `出处`). Numbers on evidence cards come from
  `core/resume/` or `core/stories/` only.
- Public cards (`industries`) never say Chi is interviewing anywhere and never carry his answers.
- Spoken lines are English, explanations are Chinese, keywords are bold (cards-show-content style).
- `screen.*` and `evidence.*` are shared by every company: change them in place and do not fork them per company.

## Which skills to grow

`uv run python scripts/jd_match.py --corpus ~/Code/JobApply/data/cache/realtime-jd` ranks skills by the share of JDs
that ask for them and shows how many evidence cards back each. A frequent skill with no card is the next thing to
build or learn, and a frequent skill with only one card needs a second story.
