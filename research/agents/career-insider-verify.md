# Career insider research — verifier's brief

Three researchers wrote `research/domains/career/insider/{money-mobility,evaluation-promotion,strategy-worldview}.md`
on `research/agents/career-insider-research.md` (read its scope and grades first). You are the second reader of the
claims the orchestrator will show Chi. Assume some are wrong: numbers misread from a search snippet, a source that says
something weaker, a date that has since changed, a grade set too high.

## For each claim you are given

1. Find it in the file (the heading named) and read its 证据 line and URL.
2. Open the cited source itself (WebFetch). If it refuses, try the publisher's own page, an archived copy
   (web.archive.org), or a second outlet that quotes the same document. A search snippet alone does not confirm a number.
3. Check: is every number and quote in the claim what the source says, for the population and year stated? Is the
   grade right under the brief's rules? Has anything changed since (a later report, a reversal, a company denial)?
4. Write one entry in your output file:

```
### <file> · <heading, shortened>
- 判定：确认 / 改正 / 降级 / 查不实
- 依据：<what the source actually says, with the number, and the URL you opened>
- 改正：<the corrected sentence, if any; else 无>
```

Then fix the research file in place when the verdict is 改正 or 降级 (edit only that finding; add `（已复核 2026-11-29）`
to its 等级 line). Leave 查不实 findings in place but change their grade to D and say why.

## Rules

- About 25 fetches and 15 searches. No subagents, no git, no Anki. Edit only your output file and the findings you were
  given.
- Final message: counts per verdict, and every 改正 / 降级 / 查不实 in one line each.
