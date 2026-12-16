# Review: unit ai-eng-rest (ai-eng t01, t03, t05, t06, t07, t08, t12), 60 new cards

Reviewer: independent. Read all 60 cards in full. Checked against: Slack docs (Events API, verifying requests, chat.startStream/appendStream/stopStream, rate limits, setStatus, interactivity), AI SDK docs (stream-protocol, chatbot-resume-streams, chatbot-tool-usage, streaming-data, chatbot), RFC 8693, RFC 8628, Anthropic structured-outputs and parallel-tool-use pages, MDN SSE, Vercel pages (permissions, slack, dashboard, pr-review, investigation, agent-evals blog, eve blog, cli logs, observability, global-options, login). All fetched 2026-12-15.

## Mechanical gates

- `term_order.py ai-eng`: 291 cards, 0 used before taught.
- `plain_style.py` on all 60 cards: ok. `phone_diagrams.py` on t01, t03, t05, t06, t07, t08, t12: ok.
- Mermaid: 21 of 60 cards carry a diagram (35%, bar is 30%); all 21 render (`_mermaid_svg` True).
- Python snippets run (scratch files, pydantic and numpy via uv): dedup_groups, chunk_python (Retry.delay 4-6, Retry.run 8-9, handler 11-12 as the card says), fingerprint/compare, enclosing_symbols, verify (3 cases), score, run_all, record_step, SSEBuffer + Message (7-event stream cut at about 100 different split points always gives `[{"type":"text","text":"Hello"}]`), parse_partial_json (card examples reproduce), verify_slack (returns True on Slack's documented example secret/timestamp/body/digest), device_login (pending, slow_down gives interval 5, 5, 10), CLI main (exit 3), render_approval/render_text (3000/3000/1000), emit_chart, parse_with_retry (validation error fed back). No snippet fails.
- Numbers re-derived: 0.75^3 = 42.2%; 0.75^4 = 31.6%; 0.8^5 = 32.8%; pass@5 at 0.8 = 99.968%; 5/5 upper bound 1-0.05^(1/5) = 45.1%; 10/10 = 25.9%; cost per success 2.35/3 = 0.783 and mean of successes 0.563; latency 0.8+150x0.02 = 3.8 s, serial 4x(3.8+1.2)+3.8 = 23.8 s, parallel 3.8+1.2+3.8 = 8.8 s; 1-0.95^6 = 26.5%; 80 trials / 10 = 8 rounds; code-review example 35/50 = 70%. All match the cards.

## Coverage (work-list point -> card)

| Leaf / point | Card | Verdict |
|---|---|---|
| E1 task = instruction, environment, verifier, known-good solution; pyramid post | aie-eval-task-anatomy, aie-eval-reliable-agent-answer | ok, with mechanism |
| E2 per-constraint scoring; early step corrupts later; steps as well as whole | aie-agent-evals-per-constraint, aie-agent-evals-answer | ok |
| E3 look per task; cost per success incl. failures | aie-eval-cost-per-success, aie-eval-4of5-answer | ok |
| E4 ground truth, metrics, mechanical patch check, noise control, calibrated judge | aie-codereview-eval-dataset-metrics / -verify-noise / -answer | ok (see F-9) |
| E5 replay w/o leakage, scoring, unsupported vs wrong, no-problem cases | aie-investigation-eval-replay / -scoring / -answer | ok |
| E8 fresh sandbox per trial, concurrency cap, gateway, durable transcripts, reader agents | aie-trials-at-scale | ok; the "Blob for traces" example in the work list is not named (minor, F-20) |
| G2 log which content influenced an action | aie-injection-influence-log | ok |
| G3 caller ceiling, per-action scope, thread = context, token exchange | aie-agent-authority-delegation / -answer, aie-token-exchange-on-behalf | ok but F-1, F-2 |
| F3 validate with pydantic + retry; truncation and refusal | aie-structured-validate-retry, aie-structured-output-answer | ok, verified vs Anthropic doc |
| R3 chunk by syntax; embedding vs grep vs graph; agentic; fresh index; diff context | aie-code-chunking-by-syntax, aie-code-search-toolset, aie-review-context-from-diff, aie-code-retrieval-answer | ok |
| R4 structured query, fingerprints, window compare, cap results | aie-log-structured-query, -fingerprint-compare, -tool-result-shape, -retrieval-answer | ok (F-5) |
| F4 embedding dedup / cluster | aie-embedding-dedup-cluster | ok |
| O3 latency decomposition | aie-agent-run-latency, aie-agent-latency-answer | ok |
| Q3 cost per success, outcome / guardrail / efficiency | aie-agent-metrics-efficiency, -answer | ok |
| Q1 first feedback + evidence | aie-ux-first-feedback-evidence, aie-ux-correct-undo-feedback, aie-ux-judgement-answer | ok |
| U1 incremental parse, cancel, reconnect, proxies | aie-ui-stream-protocol / -incremental-parse / -partial-json / -cancel-resume / -proxies-errors / -answer | ok, very accurate vs AI SDK docs |
| U2 typed parts, progress, approval UI | aie-ui-typed-parts-states, -long-running-progress, -approval-card, -progress-answer | ok |
| U3 generative UI | aie-genui-data-parts, -contract-fallback, -answer | ok |
| U4 Slack | aie-slack-events-ack-async, -thread-identity-approvals, -output-limits, -stop-signout-failures, -answer | ok; all Slack numbers verified |
| U5 CLI auth, idempotency | aie-cli-tty-modes, -auth-idempotent, -answer | ok |
| U6 one agent many surfaces | aie-surfaces-core-adapters, -context-handoff, -answer | ok |

No point is missing. Every "write these" point has a card with mechanism.

## Findings

Format: card id | severity | what is wrong | what it should say (source)

- F-1 aie-agent-authority-delegation, aie-agent-authority-answer | wrong | Says writes that change resources "必须经批准" and that the audit log records session start, permission request and approval "并写明是谁". Vercel permissions.md: GitHub writes (create/update/close a PR) need NO plan approval, and a protected-preview share link also needs none; the permission-request event is recorded as a system event, only session start and approval name the user. | Add the two exceptions to the authorization list; say the request event is a system event (vercel.com/docs/agent/chat/permissions.md).
- F-2 aie-agent-authority-delegation, aie-agent-authority-answer | unverified | "令牌短期有效" is presented inside the Vercel Agent model; no Vercel page says Agent tokens are short-lived. | Mark it as a recommendation, not a Vercel fact.
- F-3 aie-token-exchange-on-behalf | weak | The listed request parameters omit `subject_token_type`, which RFC 8693 s2.1 makes REQUIRED, and do not say `actor_token` is optional. A reader who builds from the card gets an invalid request. | Add `subject_token_type=urn:ietf:params:oauth:token-type:access_token`; note actor_token optional (RFC 8693 s2.1). The `act` and "only top-level + current actor" claims are correct (s4.1).
- F-4 aie-ui-stream-answer | weak | Follow-up answer offers "或者只补发 id 大于最后一个的帧" for resume. AI SDK frames carry no SSE `id`, and the resume page says a reload keeps no streaming state, so a reload needs a full replay (only same-instance reconnect can continue). | Say: after reload always replay in full; partial resume only for the same chat instance and with `resumeStreamIsReplay: false` (ai-sdk.dev chatbot-resume-streams).
- F-5 aie-log-structured-query | weak | The shell comment says "14:00-14:30" but `--since 2h --until 1h` is a one-hour window; the second command uses bare `vercel logs` where the docs use `vercel logs runtime`; the jq filter does not test `.type == "request"` (docs do), so the `--json` summary line may break it. | Use the docs form `select(.type=="request") | .data | {requestPath, requestId, timestamp}` and a window that matches the comment (vercel.com/docs/observability/debug-production-errors.md).
- F-6 aie-slack-thread-identity-approvals, aie-slack-stop-signout-failures | unverified | Mixed in with the Vercel-cited facts are design details the source does not state: `thread_ts` as session key, the random OAuth `state`, "only a login prompt visible to the user", cancellation "takes effect between steps". They read as Vercel behaviour because the 出处 fold covers the whole card. | Label them as "a sensible design" or drop them. Everything else (team lock per thread, edit does not trigger, Slack Connect ignored, `@Vercel stop`, signout/logout, missing-scope and revoked-token handling, approver's access) matches slack.md.
- F-7 aie-codereview-eval-dataset-metrics | weak | Worked example: "40 known defects, 30 of 50 comments hit them, recall = 30/40". 30 comments matching defects is not the same as 30 defects found (two comments can hit one defect). | Say "30 of the 40 defects were found, by 34 comments", or define the hit unit once.
- F-8 aie-review-context-from-diff | style | "上面三行就判了空" and aie-agent-run-latency "（上面）" use the banned back-reference word (plain_style does not catch it). | Rewrite without "上面".
- F-9 aie-review-context-from-diff | weak | `enclosing_symbols` compares changed lines with `node.lineno`; in Python 3.8+ `lineno` is the `def` line, so a change on a decorator line is missed (the chunking card does handle decorators). Nested functions return both inner and outer names without saying so. | Use `min(decorator linenos)` as in the chunking card, or state the limit.
- F-10 aie-log-fingerprint-compare | weak | Only 16+ hex chars are normalised; common 7-12 char short SHAs and 8-char ids stay in the template and fragment groups. The card warns about fragmentation but does not give this case. | Add a rule for `[0-9a-f]{7,}` when mixed with digits, or name the limit.
- F-11 aie-trials-at-scale | weak | Gives "至多 40 个 reader" and Hobby/Pro limits correctly in spirit but the card never says the 10-concurrent cap in the source is the Hobby plan limit (Pro up to 10,000), so "上限由平台配额决定" is vague on the one number the blog gives. | Add: Hobby 10, Pro up to 10,000 (blog agent-evals Step 4).
- F-12 aie-cli-tty-modes | weak | Introduces exit code 3 for "needs approval" and describes 0/1 only. Vercel CLI documents 0 success, 1 operational failure, 2 usage error (global-options.md); the card's convention silently drops 2 and does not say 3 is its own invention. | State 2 = usage error exists, and that 3 is a convention you define.
- F-13 aie-ui-approval-card | unverified | `approvalDescriptor` is described as "服务端算好的 ... 客户端只负责展示". The docs say opaque, optional, application-specific metadata that clients may render or persist but must not use to decide approval; "server computed" is an inference. `experimental_toolApprovalSecret` is correctly named and marked experimental in the page. | Quote the doc wording; keep the "experimental" label on the card.
- F-14 aie-slack-output-limits | weak | `chat.update` "合并到每 2 秒一次 (每分钟约 30 次，低于 50 的限额)": Tier 3 is "50+ per minute" per method per workspace per app, shared across all threads, so one busy channel can exhaust it. The setStatus note is right (two-minute timeout, replaced by agents.sessions.setStatus). | Say the limit is shared across concurrent runs and give a per-workspace budget.
- F-15 Product-sense (t12 answer cards: aie-ux-judgement-answer, aie-ui-progress-answer, aie-genui-answer, aie-slack-answer, aie-cli-answer, aie-surfaces-answer, aie-ui-stream-answer) | weak | Judgement test. The structure "做什么 / 砍什么 / 怎么知道有效" is right and most items have specifics (1 s first feedback, 15 s heartbeat, 3 s ack, 12,000 chars, `[DONE]`, exit code 3). Weaknesses an interviewer would press: (a) the metrics have no targets or decision thresholds (what acceptance rate or stop rate means ship / fix / kill); (b) no segmentation by user type or task and no counter-metric trade-off beyond one line; (c) aie-ux-judgement-answer's "砍掉" list (themes, avatars, anthropomorphic copy, typewriter animation) is generic UX advice any candidate gives, and "找 5 个真实用户" has no protocol; (d) none say what would make the candidate reverse the decision. | Add one threshold per metric (e.g. first visible feedback p95 under 1 s; edit-after-accept above X% means the suggestion is wrong, not trusted), one named trade-off per cut, and a reversal condition. The progress-answer, slack-answer and surfaces-answer are already close; ux-judgement-answer and genui-answer need the most.
- F-16 aie-ux-correct-undo-feedback | weak | Table of Amershi guidelines is correct (G2, G7-G11, G15, G16) but the "by default reversible" example (open a PR, not merge) is the only concrete product scene; "G10 不确定时缩小范围" gets one line with no example of the clarifying question. | Add one worked clarifying question.
- F-17 aie-ui-long-running-progress | weak | The 0.1 / 1 / 10 s limits are cited from NN/g (not re-fetched by me; widely known and consistent). "合并到每秒最多更新一次状态行" conflicts mildly with aie-ui-stream-proxies-errors ("每 50 毫秒") without saying one is for status text and the other for DOM paint. | Distinguish status-line cadence from render batching; AI SDK `useChat` has a `throttle` option for the latter (chatbot docs).
- F-18 aie-embedding-dedup-cluster | weak | Union-find code builds the full n x n similarity matrix, fine for the toy but the card then says "几千条还行" for threshold clustering; at 10k x 10k float64 that is 800 MB. The card does note quadratic cost. | State the memory number or say to batch.
- F-19 aie-structured-validate-retry | weak | `parse_with_retry` references `Refused` and `Truncated` that the snippet never defines (I had to define them to run it). | Define the two exceptions in the snippet.
- F-20 aie-trials-at-scale | missing (minor) | The work list names Blob as the durable trace store; the card says only "持久存储". | Name one concrete store as an example.
- F-21 aie-investigation-eval-scoring | weak | Snippet uses undefined `WRITE_TOOLS`; `c in r` substring match counts a cited line that is a substring of unrelated output. | Define the set and match by log-line id.

## Verified claims (no finding)

Slack: 3 s ack, retries immediately / 1 min / 5 min, `x-slack-retry-num`, `x-slack-retry-reason: http_timeout`, `x-slack-no-retry: 1`, 30,000 events per workspace per app per 60 min, `app_rate_limited`, signing algorithm and 5 minute window (example digest reproduced), stream 10 minutes not extended by append, 12,000 characters cumulative with `msg_too_long`, 50 unique tasks, 50 blocks + 50 in stopStream, `streaming_mode_mismatch`, `message_not_owned_by_app`, `message_not_in_streaming_state`, Tier 2 / Tier 4 / Tier 3, 429 + Retry-After, one message per second per channel, interaction ack 3 s and `response_url` 5 uses in 30 minutes, setStatus two-minute timeout. AI SDK: every frame name, `x-vercel-ai-ui-message-stream: v1`, `[DONE]`, finishReason set, `reset-step` semantics, `steering-message` experimental, `data-*` with same-id reconciliation and `transient`, tool part states, `sendAutomaticallyWhen`, `lastAssistantMessageIsCompleteWithApprovalResponses`, `activeStreamId`, GET 204, `resumeStreamIsReplay`, stop endpoint rules. RFC 8628: `interval` default 5, `slow_down` +5, error codes. RFC 8693: `act` nesting, current actor only. Anthropic: refusal 200 + billed, max_tokens, enum case, grammar compile latency, reasoning_extraction refusal. Vercel: agent-evals numbers ($0.56 / $0.78, 24th St $9.27, 9 of 10 passes gave up without searching, 40 readers, 80 trials, frozen clock), eve (channel adapter file, handoff, `ai.eve.turn` span), pr-review ("Guidelines are treated as context, not instructions", sandbox tests, Dependabot/Renovate skipped), slack.md (team lock, edit, Slack Connect, stop, signout, scope, revoked token, Code Channel).

## Read first (strongest 5)

1. aie-ui-stream-cancel-resume (mechanism, diagram and the stop-vs-disconnect distinction all match the AI SDK page exactly)
2. aie-slack-events-ack-async (verification code reproduces Slack's digest; retry schedule exact)
3. aie-ui-stream-incremental-parse (code passes the split-invariance test the card claims)
4. aie-eval-task-anatomy (the "9 of 10 passes gave up without looking" lesson, frozen clock caveat)
5. aie-agent-run-latency (arithmetic re-derived, parallel saving explained as saved model calls)

## Weakest 5

1. aie-ux-judgement-answer (generic product advice, no thresholds, F-15)
2. aie-agent-authority-delegation (missing GitHub-write exception, F-1, F-2)
3. aie-token-exchange-on-behalf (omits required `subject_token_type`, F-3)
4. aie-log-structured-query (window and jq mismatches, F-5)
5. aie-ui-stream-answer (resume advice that contradicts the reload caveat, F-4)

## Counts

wrong 1, missing 1, unverified 3, weak 15, style 1 (21 findings). Coverage of work-list points: complete.
