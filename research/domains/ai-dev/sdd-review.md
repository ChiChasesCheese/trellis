# t09 SDD cards review

| id | verdict | change |
|---|---|---|
| aid-sdd-95-5-four-headings | fixed | code block headings now ## (source template uses ##) |
| aid-sdd-vibe-five-traps | ok | 12 questions, scoring bands match source |
| aid-sdd-proposal-skeleton | fixed | heading levels match source; "最容易漏" (author's ranking, not in source) became "要写具体的三处" |
| aid-sdd-spec-granularity | ok | |
| aid-sdd-trust-ai-spec | ok | |
| aid-sdd-spec-drift-ci | fixed | yaml comment restored to the source wording |
| aid-sdd-design-skeleton | fixed | dropped unsupported "最容易被省掉 / agent 才不会越界" |
| aid-sdd-adr-format | fixed | "每条挂回 proposal" overstated (only reason 1 does); now "具体需求或约束" |
| aid-sdd-adr-collect-result | ok | |
| aid-sdd-task-skeleton | ok | |
| aid-sdd-task-order | fixed | T6 row: its 依赖 field says T2; table now says why it sits after collectors |
| aid-sdd-cost-spec | ok | |
| aid-sdd-openspec-change | fixed | archive path: now says archive dir, with the real example path (source contradicts itself; code dir wins) |
| aid-sdd-change-proposal | ok | backoff delays match proposal and delta spec; attempt count left out on purpose, correct |
| aid-sdd-delta-spec | fixed | heading levels and "with jitter" match source; dropped MODIFIED (not in the book text, only vendored tool files) |
| aid-sdd-brownfield-onboard | ok | |
| aid-sdd-openspec-project-md | fixed | "五段" is six; dropped inferred claim about citing 已知 gap in Why |
| aid-sdd-four-layers | ok | pacing (week 1 / 2 weeks / 1 month) is in week4/advance/04 |
| aid-sdd-bmad-openspec-combine | ok | |
| aid-sdd-agent-contract | fixed | dropped "上游失败下游不启动" (not in source) |
| aid-sdd-pattern-choice | ok | reviewer/reviser rule is in week3/code/AGENTS.md |
| aid-sdd-hooks-vs-ci | fixed | six-hook anecdote attributed to the author; dropped "更诚实" commentary |
| aid-sdd-urgent-bug | fixed | diagram 30-40 min (source: 30-40); "10 min avoids rework" marked as author's judgment |
| aid-sdd-tdd-boundary | fixed | no-official-switch point attributed to the author |

Least-sure claims: all four checked against source and are advice from the source, now attributed where stated as fact.
Checks: validate 0 errors, term_order 0, plain_style ok, phone_diagrams ok, card_len none over 700.
Note: validate's parser is not fence-aware, so a line starting with `## ` inside a code block breaks it; those lines carry a two-space indent.

DONE
