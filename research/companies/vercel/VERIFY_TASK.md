# Task: verify the skill map's coverage by reading every cited card in full (two agents, one group each)

`SKILL_MAP.md` judged covered / thin / missing from each card's question and the first 150–230 characters of its
answer. Chi's bar (`RESEARCH_TASK.md`, "The bar") requires reading the cards. Your job is to re-judge your group's
leaves from the full text, point by point, so the card writers later fill only what is really absent.

Repo `/Users/chiserver/sessions/trellis`. Read first: `RESEARCH_TASK.md` ("The bar"), and in `SKILL_MAP.md` §1, §4 (your
areas) and §6. Leaf data is in `tools/data1.py` … `tools/data6.py` (read them, do not edit them).

## Groups
- **Group 1**: areas F, T, C, M, S, D, R, E, G.
- **Group 2**: areas O, I, K, B, N, U, Q, P, TS, V, Y, H.

## For every leaf in your group
1. Open every cited card in full (`vault/**/cards/**/<card id>.md`; the id after `domain:` is the file name). A card id
   that does not resolve is a finding.
2. For each "strong answer contains" point of the leaf, decide: **taught** (a card explains it, with the mechanism, so
   Chi could say it in an interview), **mentioned** (named without the why or how), or **absent**. Quote the card id
   that teaches it.
3. For thin and missing leaves, search the whole vault once more for each absent point (several phrasings, Chinese and
   English: `grep -ril` over `vault/**/cards`); add cards you find. "Missing" must mean you looked.
4. New status: **covered** only if every point is taught; **thin** if some are; **missing** if none are.
5. Note any cited card that is wrong, outdated (check against the Vercel docs facts in `catalog/raw/company.md`) or
   so long or vague that it does not teach the point. These go to Chi, not to be fixed by you.

## Output
`research/companies/vercel/verify/group<N>.json`, a list with one object per leaf:
```json
{"leaf": "I1", "old_status": "thin", "new_status": "thin",
 "points": [{"point": "<the point text>", "verdict": "taught|mentioned|absent", "cards": ["domain:id"]}],
 "cards_read": ["domain:id", "..."], "cards_added": ["domain:id"], "unresolved_ids": [],
 "card_problems": [{"card": "domain:id", "problem": "..."}], "reason": "one line"}
```
Write the file leaf by leaf (append and rewrite as you go) so a usage-limit death leaves work behind. Resume rule: if
the file exists, skip leaves already in it.

## Rules
- Write only your JSON file. No git, no vault edits, no Anki, no subagents, no web search (this is a reading job).
- Do not soften: a point a card only names is "mentioned", not "taught".
- When done, report: counts old → new status, the leaves whose status changed and why, card problems found, and the 5
  verdicts you are least sure of.
