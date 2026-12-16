# Trim and readability pass — the Vercel Agent prep cards (2026-12-15)

Chi read samples and asked: 「完整审阅和优化可读性……减少废话，第一性原理让我尽快掌握岗位核心」. The cards were just
written and independently reviewed for correctness; this pass makes them fast to read without losing anything an
interviewer would probe. The repo's trimming standard applies: read `research/agents/trim-long-cards.md` ("The one
test", "Rules for every card", "How to work") first — it is the rule here too. This file adds what is specific.

## The one test, again

Every line that stays tells Chi something the rest of the card does not: a mechanism, a number with its unit, a
failure and how it shows, a decision and its cost, a concrete scene. A line that restates the question, announces what
follows, generalises ("要根据场景权衡"), or repeats another line goes. When in doubt, cut.

## Readability rules for these cards

0. **First principles.** Chi wants the core of the role fast. Where a card's answer exists because of a root
   constraint (the model's output cannot be trusted; an investigation outlives a process; a token is a capability;
   a user waits on every second; production cannot be touched without approval), say that constraint in one clause at
   the start of the answer, then the mechanism that follows from it. Reorder what the card already says; do not invent
   a constraint the card does not support.
1. **The answer comes first.** The first line of `## A` is the answer itself in one sentence, bold-led
   (`**结论。** …` or the domain's own first label). No warm-up, no restating the question.
2. **Then the mechanism, laid out**: a short list, a table or the existing diagram — not prose about the content.
   Bullets start with a short bold phrase. One idea per bullet.
3. **Each fact once.** If two bullets say the same thing, keep the better one. A fact that a sibling card in the same
   node already teaches in full gets one clause here, not a paragraph (the card must still make sense alone).
4. **Numbers stay** (with units and their condition). Corrections from the reviews stay exactly as fixed — do not
   re-introduce a claim the review removed (the review files are in `research/companies/vercel/review/`).
5. **Spoken-answer cards** ("面试里被问…", "say", "-answer", "-interview"): 4–7 bullets in speaking order, each one line;
   follow-ups as one line each (question → one-clause answer). No paragraph explaining why the answer is good.
6. **Keep**: diagrams (mermaid / svg), code that is the point and ≤ 25 lines, the `<details class="pt">` 出处 fold
   (do not shorten sources), design-choice labels ("我的推理", "设计选择"), and any "unknown / not documented" line —
   those are facts too.
7. **Language**: plain spoken Chinese, English technical terms in English. No new facts, no web.
8. **Length**: aim ≤ 600 汉字 per answer (code, diagrams and the 出处 fold not counted); ≤ 700 hard ceiling unless
   cutting would lose a probe-worthy fact — list those cards in your report.

## Your batch and how to work

A file under `sources/local/audit/trim-vercel/` (named in your prompt) lists your card files, one path per line. Edit those files in place and
no others. Originals are in git (commit `cc2e229bd` and earlier); `git diff <file>` shows your change. Card by card,
never a bulk rewrite script (a script may only measure). Do not touch frontmatter (`id`, `node`, `type`, `step`, `tags`).
**Every card is read in full in this run** — Chi asked for a complete review, and length is not the test: a 400-字
card can still open with a warm-up, say a fact twice or bury its answer. Judge each card line by line against the rules
above. Log every card, one line each, in `sources/local/audit/trim-vercel/<batch>.log`:
`<id> | kept | <why every line passes>` or `<id> | edited | <what went, what moved first>`.
Resume rule (restart only): a card already in your log is done; skip it.

## Gates (run before you report)

```
uv run python scripts/card_len.py --over 700 $(cat <your batch file>)
python3 scripts/plain_style.py $(cat <your batch file>)
uv run python scripts/check_mermaid.py $(cat <your batch file>)
uv run trellis --domain <each domain you touched> validate        # 0 errors
uv run python scripts/term_order.py ai-eng   # and sr-craft, ai-dev when touched: 0 used before taught
git checkout -q uv.lock
```

No git add or commit, no Anki, no subagents, no web. Report: cards edited, median 汉字 before → after, cards left above
600 and why, and any card where you were unsure a cut lost a fact (id + the cut line).

## Second pass: tighten (batches that came back longer)

The first pass moved the answer to the top of every card — right — but in three batches it added a bold lead and left
everything under it, so the cards got longer (vercel-b +5%, ai-eng-b flat) and 38 stayed over 700. The bar for the
second pass is measurable:

- **Batch total at least 15% below HEAD**, and **every card ≤ 700** (`card_len.py`). A card may stay above 700 only if you
  name, in the report, the probe-worthy facts that would go; "dense" is not a reason. The first-pass batches reached
  −16% and −18% without losing facts, so this is achievable.
- **The lead says it once.** After the bold lead, delete every clause below that restates it — numbers included: a
  number appears once on a card. A bullet that only re-explains the lead goes; a bullet that adds a mechanism, number,
  failure or decision stays, cut to that addition.
- **Cut words, not facts.** Connective filler goes (也就是说、换句话说、需要注意的是、这意味着、具体来说、总的来说、
  首先/其次/最后 when the list order already says it); so do sentences explaining why the card's own answer is good,
  restatements of the question, and a table that repeats the bullets (or bullets that repeat the table: keep one).
- **Facts stay** (rule "A fact is not filler" below). Corrections from the reviews stay exactly as fixed.

Measure before you start and after you finish (the same count the 700 gate uses):

```
uv run python scripts/trim_audit.py --length @<your batch file>          # total, median, over 700, longer than HEAD
uv run python scripts/trim_audit.py --lines @<your batch file>           # numbers that vanished, with the old lines
```

Every number `--lines` reports must either still be on the card in other words (say so in the log) or be restored.

**A fact is not filler.** A line naming a distinct fact (a trigger type, a limit, a documented gap, a vendor's number, an
exception) stays even if the card is long; filler is only what announces, restates, generalises or repeats. When unsure,
keep the fact and cut the words around it.

**One card at a time with the Edit tool.** Never apply card text through a script, even a "small replace"; a script may
only measure. Write each log line right after the card, naming what was cut.
