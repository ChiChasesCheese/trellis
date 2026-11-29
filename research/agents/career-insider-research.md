# Career insider research ("邪修") — researcher's brief

Chi (2026-11-29) has the deck 职业发展与谈判 (`skeleton/career.yaml`, cards in `vault/domains/career/cards/`) and
Sr 工作方法 (`skeleton/sr-craft.yaml`). They read like a careful book: balanced principles, few numbers. He wants the
other kind: 「邪修……真的行业冷知识，或者真的能让自己职业发展非常成功的方法论世界观，比如跳槽 > 内部升职」. That is:
what actually moves a software engineer's pay, level and options in the US tech market, how organisations really decide
about people, and which popular beliefs are false — each backed by evidence, not by vibes.

**Scope (Chi, same day): 「关键是硅谷，美国科技大厂的逻辑，不是一般行业或者科技公司」.** Every finding must be about how
Silicon Valley and US Big Tech (Google, Meta, Amazon, Microsoft, Apple, Nvidia, Netflix and their peers such as
Stripe, Uber, Airbnb, Databricks, OpenAI) actually work for software engineers: their levels, comp mechanics,
calibration and promotion systems, layoff practice, hiring and team matching. Economy-wide or other-industry data may
appear only as one line of backdrop when no Big Tech-specific source exists, and must say so.

## What counts

- **Counterintuitive or unspoken**: what insiders (recruiters, hiring managers, comp teams, calibration committees,
  labour economists) know and candidates usually do not. "Work hard and be nice" does not count.
- **Quantified where possible**: a number with its source, sample, year and population (e.g. job switchers' median
  wage growth vs stayers', from which series, which years).
- **Actionable**: what a mid-career software engineer would do differently tomorrow.
- **Bounded**: when it stops being true (seniority, market cycle, company type, visa status).
- Myths count too: a widely repeated career claim that the evidence contradicts or does not support, with that evidence.
- The existing deck already states the textbook version of many topics (leveling, promotion packets, sponsors, brag
  documents, negotiation basics, Voss techniques, equity anatomy, career capital, managing your manager). Skim
  `skeleton/career.yaml` first. Repeat a topic only if you bring what the deck lacks: data, the mechanism behind it, or
  the insider view.

## Evidence grades (mark every claim)

- **A**: peer-reviewed study, administrative data (Census, BLS, Fed), large field experiment.
- **B**: large industry dataset or survey with stated method (ADP, levels.fyi, Payscale, LinkedIn Economic Graph,
  Carta, Gallup, SHRM, a big company's published data).
- **C**: consistent testimony of several independent insiders (named recruiters, comp or HR leaders, engineering
  managers writing under their name), or a well-known practitioner book whose claim matches others.
- **D**: single anecdote, viral post, or a source that does not show its data. Keep a D only to report it as unverified
  or as a myth.

Never upgrade a claim beyond its source. Check that the source says what you claim (open it; a search snippet is not
enough for a number). Prefer 2023–2026 data; flag older figures and why they still hold. Medium blogs, LinkedIn posts
and content farms are D at best. If a fetch fails, try the original publisher or an archived copy; record what failed.

## Output: one file, `research/domains/career/insider/<your area>.md`

Chinese prose, English terms in parentheses on first use. For each finding:

```
### <一句话结论，具体，可检验>
- 等级：A / B / C / D
- 证据：<数字 / 发现>，<来源名>（<年份>，<样本/人群>）<URL>
- 机制：<为什么会这样，一两句>
- 怎么用：<具体动作>
- 边界：<什么时候不成立>
```

Then a section `## 流传但站不住的说法` for myths (same fields, 证据 showing why it fails), and `## 没查实的` for claims
you looked for and could not verify (with what you tried). Aim for 15–25 findings and 3–8 myths in your area, quality
over count. No filler, no motivational tone.

## Rules

- Web search budget: about 30 searches and 30 page fetches. Spend them on primary sources.
- Work claim by claim; write each into the file as you go (resume rule: an existing file keeps its findings; continue
  after the last one).
- No subagents, no git, no Anki, no edits outside your output file.
- Final message: the file path, the count of findings per grade, and the five findings you think are most valuable,
  plus the three claims you are least sure of and why.
