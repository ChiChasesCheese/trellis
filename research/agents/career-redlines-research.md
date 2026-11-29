# Career gray zone and red lines ("禁区") — researcher's brief

Chi (2026-11-29): 「更黑暗的歪门邪道，比如谎报 competing offer，还有背调职级、裙带关系、虚假简历或者 refer、面试作弊、简历
提示词注入……说明公司怎么规避、什么机制、具体例子；灰色和红线都有什么；别人都在干啥，公开的未公开的；必须深入，具体行为，
紧跟潮流」. Scope as in `research/agents/career-insider-research.md`: US Big Tech and Silicon Valley, 2023–2026 first.
Grades A–D as there (first-hand forum posts: C if several agree, D if one; say so).

## What to find, for each tactic

- **What people actually do**: the concrete behaviour as reported (news, court filings, DOJ/FBI releases, company
  statements, named recruiters, forum posts), how common it is (data with method, or say there is none), and the
  2024–2026 trend.
- **How companies catch or prevent it**: the mechanism (offer verification rules, background-check vendors and what
  they verify, The Work Number, identity checks, in-person rounds, proctoring and follow-up probing, ATS/LLM screening
  defences, conflict-of-interest and referral policies, device monitoring, DLP), with the company named when known.
- **What happened to people caught**: named public cases (rescinded offers, terminations, lawsuits, criminal charges,
  immigration consequences), and the legal basis (fraud, trade secrets, INA 212(a)(6)(C)(i) misrepresentation).
- **Gray vs red**: classify each behaviour — 灰色 (legal, norm-bending, main risk is losing the offer or trust) or 红线
  (fraud, illegal, or termination for cause) — and give the legitimate move that gets most of the same benefit,
  concretely (what to say, what to show, in which order).

Do not write operational instructions for red-line acts (how to forge a document, how to evade proctoring or
detection, injection payloads). Describe them at the level public reporting does, enough to recognise them, and spend
the depth on detection, consequences and the legitimate alternative.

## Output

`research/domains/career/redlines/<area>.md`, per finding:

```
### <一句话结论>
- 等级：A / B / C / D
- 类别：灰色 / 红线
- 别人在干啥：<behaviour, prevalence, trend, dates>
- 公司怎么查：<mechanism, company>
- 案例与后果：<named cases, outcome, legal basis>
- 正路：<the legitimate move, concrete>
- 证据：<sources with dates and URLs>
```

15–25 findings. About 30 searches and 30 fetches. Write finding by finding (resume rule: continue after the last).
No subagents, no git, no Anki. Final message: file path, counts per grade and per 类别, five most valuable findings,
three least sure.

## Wave 2 (2026-11-29): mechanisms, detection detail, gray-zone playbooks

Chi agreed to this scope after the red-line boundary was explained. Two outputs:

- `research/domains/career/redlines/wave2-mechanisms.md`: **how each red-line scheme works, as public reporting,
  court filings and vendors' own product pages describe it** (enough to understand what each defence is aimed at),
  and **detection in detail**: what interviewers probe, which signals platforms publish, which fields a background
  check compares, what The Work Number returns, how DLP and badge data are used. Still no "how to do it undetected".
- `research/domains/career/redlines/wave2-playbooks.md`: **gray-zone moves as executable steps** — sequence, timing,
  exact phrasing that is true, what to show, what to put in writing, the law that protects or limits each step
  (check statutes on official or reputable legal pages; date the check).

Same per-finding format as wave 1, plus a line `- 步骤：` for playbooks (numbered, concrete). 15–20 findings each,
about 30 searches and 30 fetches.
