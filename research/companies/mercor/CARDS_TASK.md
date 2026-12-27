# Task: write the cards of one unit part (HM / HR bank, agent-team bank, the human-data industry)

Chi (2026-12-18): "mercor 尽调生成 hm 轮和 agent 相关题库，然后和 vercel 整合成一个，确保我们搞完这个后 agent 相关面试 HM、HR
轮不用再准备别的，量可以大一点。" The research is verified and each question family is mapped onto the vault. Your
unit file lists, leaf by leaf: the interviewer question, every point a strong answer contains, which existing card
teaches each point, the points **no card teaches yet**, the home node, and the existing cards to read first. You write
the cards that teach the missing points, for the leaves of **your part** only. Repo `/Users/chiserver/sessions/trellis`.

Unit files: public units in `research/companies/mercor/cards/<unit>.md`; private units (`hm-open`, `hm-deep`, `hm-ai`,
`hr-match`) in `sources/local/plan/mercor/cards/<unit>.md`. Read the whole unit file once (the "Check log" at its end
lists corrections that override the text above it), then work your leaves in order.

## The bar

- **Every "Write these" point of your leaves is taught by a card you write**, with the mechanism (how and why), not
  named. A point you cannot teach from a source you read goes into your reply, never into a vague card.
- **Read before you write.** Read every card the leaf lists under "Existing cards to read first", in full, so you add
  only what they lack and use their terms. Read the research the leaf's Evidence line names
  (`research/companies/mercor/catalog/raw/*.md`) for facts and numbers. If a number is not in a file you read, it does
  not go on a card.
- **Interview-ready.** For each leaf of weight ≥ 4, step 1 is the answer as Chi would give it: the one-line answer,
  then 4–7 points in speaking order, then the follow-ups an interviewer pushes on, each with a one-line answer.
- **Complete.** After this deck Chi prepares nothing else for these rounds. If a strong answer needs a point the unit
  file missed, write it and say so in your reply.

## Rules Chi set (binding, every unit)

1. **No pointers on a card.** No 出处 fold, no URL, no "研究里 / 报告里 / 面经说", no file path, no git, no "见另一张卡",
   no family or leaf ids (H06, X13). A fact that ages (funding, a pause, a headcount) carries its date as content:
   「2026-11 融 $750M」. Provenance goes into your claims file only.
2. **No filler.** Every line tells something the rest of the card does not: a mechanism, a number with its unit, a
   failure and how it shows, a decision and its cost, a concrete line to say. No "本卡 / 这道题", no restated question,
   no closing summary, no section kept for its name.
3. **Self-contained, in order.** A card makes sense to a senior backend engineer who has read only the cards before it
   in the node. A term is defined in one clause at first use (`term（一句话）`) unless an earlier leaf of the same
   domain teaches it. Order inside a node (`step:` 1..n) rises in difficulty: the card that explains first, then
   comparisons and choices, then scenarios and follow-ups.
4. **English technical terms, Chinese prose.** Short spoken sentences. No Chinese translation of a term engineers say
   in English.
5. **Every number is checked.** Recompute arithmetic with `python3 -c`. Log each non-trivial claim in
   `research/companies/mercor/claims/<unit>-<part>.md` (`card id | claim | basis: file + section or URL`); private
   units log to `sources/local/plan/mercor/claims/<unit>-<part>.md`.
6. **Phone layout.** Table first-column labels ≤ 4 汉字 or one short English word; ≤ 4 columns. Mermaid `flowchart TD`
   only, ≤ 8 nodes, labels ≤ 16 characters, no parentheses inside `[...]`. Code never wraps (≤ 25 lines, Python).
7. **Length.** An answer stays under ~650 汉字; split into two steps rather than cram.
8. **Card by card.** Read, write one file, move on. Never generate cards with a script.

## Card files

- Path: `vault/<skeleton vault:>/cards/<folder>/<id>.md`. Look at 3 existing cards of the target node's siblings first
  and copy their folder layout, id prefix and front matter exactly (`system-design` `more.*` cards live in
  `cards/premium/sdx/<node id>/hi-sdx-<slug>.md`; `ml-system-design` design problems follow
  `cards/agents/msd-agents-<problem>-*.md`; `low-level-design`, `ai-eng`, `ai-interview`, `python`, `industries` each
  have their own prefix).
- Front matter: `id` (unique in the whole vault: `grep -rl "^id: <id>$" vault` before using it), `node` (the home node
  id as the unit file gives it; new nodes are already in the skeletons), `type: qa`, `step`. Then `## Q` and `## A`.
- New ids never reuse or rename an existing card's id. Never edit an existing card unless your unit file says "add
  line to <card>" or "fix <card>"; then change only that.

## Public units (`x-*`, `industry`): general knowledge

- **No company talk in general domains.** In system-design, low-level-design, ai-eng, ai-interview, ml-system-design,
  python, bagu, kafka, sr-craft: no "Mercor asks", no "for this interview", nothing about Chi. A company's published
  system is a named example with its numbers ("一家数据公司公开的调度器：每周 250 万个 eval 任务…" or the company's name
  as an example among others). Company facts live only in the `industries` branch.
- Shape of a knowledge card (as `vault/domains/ai-interview/cards/t04/*.md`): Q = a bold header line
  `**<Term> · <角度>**｜面试题|讲解 · 必会|追问|加分`, then the question as an interviewer asks it. A = `**一句话：**`,
  then table / short list / mermaid / code, then `**Staff 层：**` 2–4 bullets (a number computed live, the trade-off
  and when the answer flips, a failure mode, how to measure it), then a folded
  `<details class="pt" markdown="1"><summary>追问</summary>` with 0–3 follow-ups. Where the target domain's own cards
  use another shape (system-design `hi-sdx-*`, low-level-design problems, `msd-agents-*` design problems), follow the
  siblings' shape instead.
- **Design problems** (`agentic-system-design:agents.*`, system-design `more.*` follow-up nodes): step 1 is the full answer
  (requirements with numbers, a scale estimate you compute on the card, the architecture as a mermaid diagram, the
  data flow, the deep dives to raise, what a senior answer adds); then one card per deep dive; then the follow-ups.
- **Practical-coding and code-review leaves** (`low-level-design`, `python`, `code-core`): the card carries a short
  reference implementation with comments at every non-obvious step and the test that proves it, or the flawed code
  and the review a senior gives (what breaks, when, the fix, the trade-off). Run every snippet in a scratch file
  under your scratchpad; it must pass.
- **Diagrams** on ≥ 30% of your cards (mermaid; a table is not a diagram).
- `industry` unit: follow the three existing branches of `vault/domains/industries/cards/` (value chain, core terms,
  where software matters, `players.<co>`). Public cards never say anyone is interviewing anywhere. Existing cards there
  end with an 出处 fold: new ones do not (rule 1); dates go into the content.

## Private units (`hm-*`, `hr-match`): answers about Chi

- Cards go to `vault/private/job-search/cards/<top node>/js-<slug>.md` (never committed). Shape and tone: the
  existing `js-*` cards. **Spoken lines are English** (what Chi says aloud, in quotes, key words bold), explanations
  Chinese. A spoken answer is 60–90 seconds: ≤ 130 English words for a pitch or a why, ≤ 220 for a story.
- **Facts about Chi come only from these files**, and each one you use is logged in the claims file with the file
  and the line:
  - `~/Code/JobApply/cv.md`: the résumé as submitted. The interviewer holds this, so answers must be consistent
    with it.
  - `~/Code/JobApply/article-digest.md`: the interview-safe speech layer: which magnitudes may be said aloud and the
    "Do not say" lists. **It outranks the résumé for anything spoken.** A résumé number the digest restricts appears
    on a card only in the digest's safe form, with a line 「简历写的是 X，被问到这样说：…」 when the interviewer may quote it.
  - `vault/interviews/core/stories/S1 … S11`, `SPOKEN_FORMAT.md`, `vault/interviews/core/resume/resume.tex`.
  - The existing `js-ev-*`, `mlp-hm-*`, `mlp-deepdive-*`, `nr-*` cards, for wording already worked out.
- Where his history has nothing, the unit file says `NO EVIDENCE`: the card gives the honest answer (what he has
  done that is nearest, stated at its true size, and what he would do), never an invented story, number, colleague
  quote or opinion presented as experience.
- Never name a merchant or a coworker. Mentoring claims stay inside what the digest allows.
- Opinion leaves (why agents, reliability, build versus buy, where the field goes): a position in 3–4 sentences he
  can defend, each sentence backed by something he did or a mechanism from the knowledge cards the leaf cites, then
  the strongest counter-argument and his reply.
- Behavioural leaves: one card per distinct prompt type with the story that answers it (S-number), the spoken
  outline (situation in one sentence, his decision, the action in 3 beats, the number, what he would redo), then the
  follow-ups. A second card maps the family's other prompts to stories (`prompt → story → the one line that changes`)
  so no prompt is unprepared. Reuse a story across families only with a different angle, and say which.
- Company leaves (`match.mercor-systems`, `match.vercel-agent`) carry company facts with their dates and the lines Chi
  says. Risk questions (breach, paused customers, lawsuits, hours) are asked as neutral engineering or planning
  questions; write the exact wording.
- Fixes to existing `js-*` cards that the unit file lists (unsafe numbers, a missing company row) are part of your
  work: edit those cards in place, minimally, and list each edit in your reply.
- Private facts never leave this machine: no web requests that carry his name, employer, résumé lines or story
  details. Web is off for private units.

## Gate (run before you reply; all must pass)

```
uv run trellis --domain <domain> validate            # 0 errors; no warning that names your cards
python3 scripts/plain_style.py <each card you wrote>
python3 scripts/phone_diagrams.py <each folder you wrote into>
python3 scripts/check_mermaid.py <each card with a diagram>
uv run python scripts/card_len.py --over 800 <your cards>      # prints nothing
uv run python scripts/term_order.py <domain>         # 0, for domains with research/domains/<d>/terms.yaml
```

(`system-design` validates as `--domain system-design`; private cards as `--domain private-job-search`.)
`git checkout -q uv.lock` if uv touched it.

## Working rules

- **Resume rule:** list the cards already in your home nodes first (`grep -rl "^node: <node>$"`); a point already
  taught by a card written for this task is skipped.
- Write only: your cards, the listed in-place fixes, your claims file. No skeleton edits (a missing node goes into
  your reply), no Anki, no git, no subagents. Public units may use the web for at most 15 fetches of primary sources
  the research cites; private units none.
- Reply (≤ 15 lines): cards written per node; points you could not teach and why; in-place edits; gate status; the 5
  claims you are least sure of (card id + line); problems you saw in existing cards.

## Lessons (added as units are verified)

- From the ai-interview build: a figure goes on a card only when you can name the study and the number is in the file
  you read; recompute every worked example end to end; facts combined on one card must come from the same experiment.

## Who may edit which existing private card (parts run in parallel)

- `js-screen-*`: only unit `hr-match`. It also applies the `js-screen-*` fixes that `hm-open.md` lists (unsafe numbers
  in the pitch, the missing company rows in the why card).
- `js-ev-*`: only unit `hm-deep`. It also applies the `js-ev-*` fixes the other private unit files list.
- `js-match-*` of other companies, `mlp-*`, `nr-*`, stories, résumé: nobody edits them; report problems.
- Everyone else lists a needed edit in the reply instead of making it.

## Finishing marker

When your part is complete and the gate passes, end your claims file with a line `DONE <n> cards`. On a restart, a
claims file that ends with that line means the part is finished: reply from it and write nothing.
