# Cards for 职业发展与谈判 › Big Tech insider (t09) — writer's brief

Chi (2026-11-29) read the verified findings in `research/domains/career/insider/{money-mobility,evaluation-promotion,
strategy-worldview}.md` and said 「之前都放进来」: every finding and every myth becomes a card in the career deck, under
the branch `t09` of `skeleton/career.yaml`. What he wants from this branch is the insider logic of US Big Tech
(see `research/agents/career-insider-research.md`, Scope), with the numbers.

## Source of truth

- Only the three files above. Use each finding as it stands now: the verifiers corrected several in place (lines marked
  `（已复核 2026-11-29）`); `verify-money-strategy.md` and `verify-evaluation.md` explain the corrections. Never add a
  number, company practice or date that is not in these files.
- One card per finding or myth. When two files state the same fact (the Atlanta Fed switcher gap, the H-1B 60-day
  grace period, the Google referral bonus, remote pay), write one card and cite both.
- Keep the evidence grade the file gives (A/B/C/D, after verification). A backdrop item that is not about Big Tech says
  so on the card in one clause.

## Card file

`vault/domains/career/cards/t09/<id>.md`, ids `car-in-<short-english-slug>` (check `grep -r "^id: <id>$" vault` first).

```
---
id: car-in-<slug>
node: t09.<leaf>
type: qa
step: <1.. order within the leaf: the most useful first>
tags: [内幕]            # [误区] for a myth
---
## Q
**<English term> · <中文角度>**｜内幕 · <证据等级>

<one concrete question or situation a Big Tech engineer meets, e.g. 「手上两个 offer，Meta E5 和 Microsoft 63，都叫
Senior。差多少？为什么？」 For a myth: 「常听到「…」。这话对吗？」>

## A
**结论：** <one sentence, the answer>

**数字：** <the numbers, a small table when there are several; company, level, year>

**机制：** <why it works this way, one or two sentences>

**怎么用：** <1–3 short actions>

**边界：** <when it stops holding; what the evidence does not show>

<details class="pt" markdown="1"><summary>出处</summary>

证据 <grade>：<source name, year, population>；<URL>

</details>
```

Myth cards use **结论 / 真实情况 / 怎么用** (and **边界** if needed) instead of 数字 / 机制.

## Rules Chi set (binding)

1. Content, not talk: no meta sentences, no filler, no motivational tone; every line says something the rest of the
   card does not. Spoken Chinese prose; English technical terms as they are (level, TC, RSU, refresher, calibration,
   PIP, team match, sign-on, vest, cliff, band). A term the deck has not taught yet (see
   `research/domains/career/terms.yaml`; t01–t08 come first in deck order) gets a one-line definition in parentheses
   on first use in the card, e.g. 「GRAD（Google 2022 年起的绩效考评系统）」.
2. Numbers exactly as the source file has them, with year and population. Medians are medians; projections are
   projections; a single-source claim says so.
3. Diagrams: at least one card in four carries a mermaid `flowchart TD` (≤ 8 nodes, every label ≤ 16 characters):
   vesting over four years, a calibration-to-exit flow, layoff selection order, an offer timeline. Tables also help.
4. Code-free cards; any line in a table stays short enough for a phone.
5. Generic: never mention Chi, his employers or his own situation.

## Gates (run before you report)

```
uv run trellis --domain career validate          # 0 errors
uv run python scripts/plain_style.py <your card files>
uv run python scripts/phone_diagrams.py <your card files>
uv run python scripts/check_mermaid.py <your card files>
```

## Working rules

- Card by card, by hand; no generator script. Resume rule: list `vault/domains/career/cards/t09/` first and skip
  findings that already have a card of your leaves.
- Write only your assigned leaves' card files. Do not edit `terms.yaml`, `claims.md`, the skeleton or the findings files.
  No Anki, no git, no subagents, no web.
- Final message: cards per leaf, how many carry a diagram, new terms you defined inline (term → card id), and any
  finding you skipped and why.

## Wave 2 (2026-11-29)

Sources: `research/domains/career/insider/wave2-{hiring-leveling,inside,money-exit-visa}.md`, as corrected by
`verify-wave2-a.md` / `verify-wave2-b.md`. Lessons from the wave-1 review (`verify-cards.md`, 33 of 67 cards fixed)
are now rules:

- An inference stays an inference: write 「推测：」 before it. A conclusion, mechanism or action may never claim more
  than the finding (a sample of 7 stays 7; "most IC6s who resigned" stays that; a memo that says a range includes X
  does not say what managers do with it).
- Check the direction of every cause and effect you write; quote a source's own words when its logic looks odd
  instead of explaining it.
- D findings (one first-hand post) may become cards: say on the card in one clause who said it and when, and why it
  is plausible; never present it as a company rule.
- A wave-2 finding that repeats a fact already on a t09 card: do not write a second card. Add the new detail (a date,
  a number, a mechanism) to the existing card if that card sits in one of your leaves; otherwise list it in your
  report for the orchestrator.
- New leaves: `t09.hiring-committees-leveling`, `t09.promotion-in-practice`, `t09.taxes-benefits`,
  `t09.severance-exits`, `t09.private-equity-liquidity`; green-card and H-1B findings go to `t09.visa-realities`.

## 禁区 (t10, 2026-11-29)

Sources: `research/domains/career/redlines/{getting-hired,on-the-job}.md`. Leaves: the 11 under `t10` in
`skeleton/career.yaml`; cards in `vault/domains/career/cards/t10/`, ids `car-rl-<slug>`, tags `[禁区]`.

Front: `**<English term> · <中文角度>**｜禁区 · <红线|灰色> · <grade>` and a concrete situation (「同事说他把
另一家的口头数字说成书面 offer 拿到了加价。会出什么事？」).
Back, in order: **结论：** / **别人在干啥：** (behaviour, prevalence, trend with dates) / **公司怎么查：** (mechanism,
company) / **案例与后果：** (named cases, outcome, legal basis) / **正路：** (the legitimate move that gets most of the
benefit, concrete: what to say, show, in which order) / **边界：** / folded 出处 with grade.

Never write operational steps for a red-line act (forging, evading detection, injection payloads, hiding a second
job): describe it as public reporting does and put the depth into detection, consequences and 正路. All wave-2
rules above apply (inferences marked 推测, no widened samples, D findings say who said it).
