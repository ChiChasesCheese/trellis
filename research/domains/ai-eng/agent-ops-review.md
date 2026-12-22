# Agent-ops cards review (2026-12-22)

| id | status | what changed |
|---|---|---|
| aie-link-is-not-support | ok | PwC 94.1% / 38.9-76.8% / 24.4%, SourceCheckup ~30% and 55%, 57% (an "up to" bound), DeepTRACE 31-79% (table 1; abstract says 40-80) and 0.62 (factual support matrix) all match. |
| aie-retrieval-first | ok | Marked checked in the notes; matches. |
| aie-old-answer-is-a-lead | ok | Marked checked in the notes; matches. |
| aie-reuse-past-session | ok | MemDev-Bench 35.3 to 39.1 (relevant history), 39.6 (repo history), 42.6, 9.9-13.2, 4.8-9.9, 7.1 to 8.0, 34% fewer steps, DeepSeek-V4-Flash; the trajectory-note paper 2,391 / 62.3 / 51.6 / 18.4k / 9.4k all verified in the PDFs. |
| aie-idempotent-steps | fixed | The k-concurrent-resume result is shown for LangGraph on SQLite and Postgres only (36 of 40 cells at 100%), so the card now says that, not "frameworks this paper tested". DBOS: one probe, and the docs say "resumes from the last completed step", not explicitly "never re-run", so the wording follows the docs. Versions and the single author are confirmed. |
| aie-approval-budget | ok | 97%, 39%, 1,053, 13.6% vs 89%, 17% to 5%, 93% (March), 17% on 52 actions, 7% on Apollo synthetic attacks (not real-traffic) all match the two Anthropic pages. |
| aie-old-sessions-untrusted | ok | Marked checked in the notes; no owner or employer names. |
| aie-readonly-enforced | ok | Marked checked in the notes. |
| aie-exfil-links | ok | Marked checked in the notes. |
| aie-cache-fork | ok | Multipliers (1.25, 2, 0.1, 0.05, 0.025) and the Sonnet 5.5 prices ($2 base, $2.50 write, $0.10 read) match the pricing page. The doc confirms a fork reads the parent cache and a subagent does not. |
| aie-price-of-wrong | ok | The paper prints t=0.75 as penalty 2; the card says so and gives 3 by formula. SimpleQA 24/75/1 and 22/26/52 match. |
| aie-slack-inbox-outbox | fixed | The 3-second ack, retry and event_id dedupe paragraph repeated the existing events-ack-async card; cut to one line that points to it. The outbox, unknown state and no-idempotency-parameter points stay. |

Checks: validate 0 errors, term_order 0 used before taught, plain_style ok, phone_diagrams ok, card_len no card over 700. Five cards carry a Mermaid diagram. No owner tool or employer name found. Unchecked: the 已核 lines for cards 2, 3, 7, 8, 9, 12 were matched to the notes only.

DONE
