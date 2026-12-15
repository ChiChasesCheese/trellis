# Review: unit `design` (ml-system-design agent design problems + eval platform)

Reviewer: independent, read all 55 new cards (50 `msd-agents-*`, 5 `msd-llm-platform-eval-platform-agent-*`) in full, against `cards/design.md`, `CARDS_TASK.md` and `CARDS_VERIFY.md`.
Mechanical gate (run by me, read-only): `plain_style.py` on all 55 = ok; `phone_diagrams.py` on both card folders = ok; all 41 mermaid blocks render with `_mermaid_svg` and none exceed 12 nodes; 41/55 cards (75%) carry a diagram (bar 30%); no "上面 / 见另一张卡" violations except those listed below; `trellis validate` was not run (it touches `uv.lock` and I may not use git).
Not re-reported (already verified by caller): Wilson [23%, 88%] for 3/5; ~149 trials per arm (unpooled approximation).

Counts: wrong 5, missing 8, weak 11, unverified 4, style 4.

## Verdict as an interviewer

The set is unusually strong for a senior agent-engineering round: every 全景 card has numbers computed on the card, a diagram, named deep dives and level guidance, and the 口述 cards give a 5-minute order plus one-line follow-up answers. Almost all arithmetic re-derives exactly (see "Re-derived" below). Facts taken from Vercel pages match the primary pages. The problems are (a) a handful of concrete errors, (b) two designs whose own numbers would not survive an interviewer pushing on them (the CI gate, the 200-ticket audit), and (c) first-order capacity questions that are asked in the round but never computed (LLM token throughput for code review and background coding; log-store load in a storm; cost per investigation).

Would it pass? `investigation`, `sandbox-service`, `durable-workflow` (mechanics), `background-coding`, `skill-runtime`: yes, with the fixes below. `code-review`: passes the GitHub side, but a staff interviewer will ask "35 runs/s x 60k tokens is 126M tokens/min, whose quota is that?" and the cards have no answer. `multi-surface`: passes, but the identity story contradicts itself and the Slack streaming claim is out of date. `support`: passes on design; the metrics card has the best idea in the unit (resolution vs wrong-answer rate) but the interview card miscomputes it and the audit sample is too small to prove the stated bar.

## Coverage table (point in `cards/design.md` -> card)

Leaf K3 (code-review, GitHub side)
- App with minimal permissions, webhooks, signature, fast ack, async -> `msd-agents-code-review-intake` (permissions list, events, HMAC, 10 s, code). OK.
- Idempotent by delivery id; one run per head sha; cancel superseded -> `...-intake` (two-layer dedupe, superseded status). OK, but see bug in the handler code (finding W-1).
- Skip bots/drafts, forks without secrets -> `...-intake`. OK.
- Review comments on lines or summary; rate limits; incremental review -> `msd-agents-code-review-posting` (review API, fingerprint, compare API, primary and secondary limits). OK; one wrong mechanism (W-2).
- Link to fixes rather than push -> `...-posting` (suggestion blocks, no Contents write) and `...-interview`. OK.

Leaf Y1 (investigation)
- Trigger and eligibility -> `msd-agents-investigation-trigger`. OK.
- Run: durable workflow, tools, read-only creds, optional sandbox -> `...-loop`. OK (sandbox is one sentence; weak, see Wk-8).
- Loop: budget, hypothesis ledger, fingerprint-first, stop -> `...-loop`. OK.
- Output: streamed, cited summary, confidence, follow-up -> `...-output`. OK.
- Safety and ops: injection, redaction, cost, trace, replay evals -> `...-safety-eval`. OK.
- Scale: thousands of alerts, shared baselines, per-team limits -> `...-scale`. OK, but "platform-known incident" detection is not taught (M-4) and cost per investigation is never computed (M-5).

Leaf Y10 (platform-toolset)
- Read tools first -> `msd-agents-platform-toolset-read-tools`. OK.
- Typed tools vs CLI vs docs retrieval -> `...-read-tools`, `...-overview`. OK.
- Skills as procedures -> `msd-agents-platform-toolset-skills-writes` (four skills). OK.
- Writes behind plan approval, user permissions -> `...-skills-writes`. OK.
- Evaluate skills with replay, bounded outputs, versioned schemas -> `...-skills-writes`, `...-read-tools`. OK.
- "Reasoned from the job posting; no source describes the actual tool list" -> stated in `...-overview` (诚实声明) and `...-interview` (first bullet). OK.

Leaf Y2 (code-review bot, full)
- Ingest -> `...-intake`. Review (context, slices, sandbox validation, rank, cap) -> `msd-agents-code-review-pipeline`. Post -> `...-posting`. Safety -> `...-intake`, `...-pipeline`. Cost and quality -> `msd-agents-code-review-quality-cost`. All present. Missing: LLM throughput (M-1).

Leaf Y3 (sandbox-service)
- Control plane, microVM fleet, image/snapshot store, warm pool -> `msd-agents-sandbox-service-overview`, `...-lifecycle`. OK.
- Namespace, egress proxy, credential brokering, lifecycle webhooks -> `msd-agents-sandbox-service-network`. OK.
- Lifecycle, timeouts, GC, idempotent API -> `...-lifecycle`. OK.
- Capacity: ramp, per-tenant concurrency, fair scheduling, drain -> `...-lifecycle`. OK, one unit slip (W-3).
- Observability and billing: active CPU, abuse -> `msd-agents-sandbox-service-metering`. OK.

Leaf Y5 (multi-surface)
- Core service with sessions, runs, tools, permission service, trace store -> `msd-agents-multi-surface-overview`. OK.
- Adapters (dashboard, Slack, CLI device flow) -> `msd-agents-multi-surface-adapters`. OK; Slack streaming outdated (W-3b below).
- Streaming per surface, resumable, status -> `msd-agents-multi-surface-streaming`. OK.
- One conversation model, hand-off, capabilities -> `msd-agents-multi-surface-conversation`. OK.
- Rollout, flags, canary by team, shared evals -> `msd-agents-multi-surface-rollout`. OK.

Leaf Y6 (skill-runtime)
- Store: versioned immutable artifacts, pipeline -> `msd-agents-skill-runtime-store`. OK.
- Index, load_skill, deterministic loading -> `...-overview`, `...-scope`, `...-activation`. OK.
- Scope per session/subagent/surface; skills do not grant tools -> `msd-agents-skill-runtime-scope`. OK.
- Reliability (56%) -> `msd-agents-skill-runtime-activation`. OK, numbers match the Vercel post.
- Cache -> `...-activation`. OK (but see Wk-9 on cache fragmentation across sessions).
- Safety and governance -> `msd-agents-skill-runtime-governance`. OK.
- "Everything here is design reasoning" -> `...-overview` section 5 and `...-interview` first bullet. OK.

Leaf R5 / Y9 (support)
- Retrieve, answer only from retrieved text, cite -> `msd-agents-support-grounding`. OK.
- Resolve vs hand off (confidence, risk, frustration), handoff summary -> `msd-agents-support-escalation`. OK.
- Close the loop -> `msd-agents-support-loop-metrics`. OK.
- Resolution rate with wrong-answer rate -> `...-loop-metrics`, `...-overview`. OK (interview card miscomputed, W-5).
- Y9 intake from chat or email; classify; scoped tools -> `...-overview`, `...-grounding`. Email-specific risks are not taught (M-6).

Leaf Y11 (background-coding)
- Task intake creates durable run and persistent sandbox from repo snapshot -> `msd-agents-background-coding-intake`. OK.
- Agent loop in harness, context management -> `msd-agents-background-coding-loop`. OK.
- Checkpoints, budgets -> `...-loop`. OK.
- Network and credential policy, separate PR channel, human review -> `msd-agents-background-coding-policy`. OK.
- Observability, evals, cost per task -> `msd-agents-background-coding-evals`. OK.

Leaf Y4 (durable-workflow)
- Start API, deterministic workers, step queue, event log -> `msd-agents-durable-workflow-overview`. OK.
- Replay, timers/hooks as persisted waits, at-least-once + idempotency -> `...-overview`. OK.
- Pin version and region, history growth, cancellation -> `msd-agents-durable-workflow-versioning`. OK; one gap (M-7: concurrent writers).
- Observability, retention, encryption, access control -> `msd-agents-durable-workflow-governance`. OK; trust-boundary gap (Wk-6).

Leaf Y7 (eval-platform)
- Task store -> `msd-llm-platform-eval-platform-agent-tasks`. OK.
- Runner, concurrent fresh sandboxes, transcripts, cost caps -> `...-agent-runner`. OK.
- Graders, pass@k/pass^k, CIs, CI gate, production feedback -> `...-agent-grading-gate`. OK; the gate does not work as specified (Wk-1).

Leaf F5 (hallucination, investigation)
- Evidence one click away -> `msd-agents-investigation-grounding` (deep links, verifier, "未找到"). OK.

## Re-derived (all with python3; all match unless flagged)

- code-review: 1M/86,400 = 11.57/s, peak x3 = 34.7 ~ 35; 35 x 180 = 6,300; $0.18 + $0.03 = $0.21/run, $210k/day; cached input 60k x (0.3x3 + 0.7x0.3)/1e6 = $0.0666, total $0.0966 ~ $0.10, ~$96.6k/day (card says 9.7万, fine). Cache write surcharge is ignored (minor, Wk-10).
- investigation: 25 x 15k = 375k; 3,000 x 375k = 1.125e9; / 4M per min = 281.25 min = 4.69 h; shared path 3 x 15k x 3,000 = 1.35e8 = 8.3x less, 33.75 min at 4M/min, 13.5 min at 10M/min; 100k teams x 0.5 x 20% = 10k/day = 0.116/s; 25 x 8 s = 200 s. All correct. Storm arrival rate is 3,000/300 s = 10 alerts/s, not "light", which the card does say.
- sandbox: 2M/86,400 = 23.1/s, x3 = 69.4; 23.15 x 600 = 13,889 ~ 13,900; 69.4 x 600 = 41,667 ~ 41,700; 256/4 = 64 per host; 41,700/64 = 651.6; x1.2 = 782; 70 x 5 = 350 warm. Memory $0.0212 x 730 h = $15.5/GB-month; 2 GB x 24 x 0.0212 = $1.02; CPU 1% of 1 vCPU x 24 x 0.128 = $0.031; $1.05; full load $3.07 + $1.02 = $4.09; memory share 97%; wall-clock billing would be 3.9x. All correct. Pricing ($0.128/h, $0.0212/GB-h, $0.08/GB-month, 10,000 concurrent, 150 start + 500/min ramp to 5,000 vCPU/min) matches `vercel.com/docs/sandbox/pricing`.
- multi-surface: 3,000 x 5 = 15,000 events/s. Correct.
- background-coding: 5,000 x 2/24 = 416.7, x3 = 1,250; $4.50 + $0.75 = $5.25; cached $1.665 + $0.75 = $2.415; sandbox 4 GB x 2 h x 0.0212 = $0.170 + 2 vCPU x 2 h x 10% x 0.128 = $0.051 = $0.22; ($5.25 + $0.22)/0.6 = $9.12; cached ($2.415 + $0.22)/0.6 = $4.39; 5 GB x 200 x $0.08 = $80/month; $240/60 merged = $4. All correct, but see Wk-4 on the "+30%" sentence.
- durable-workflow: 1M x 30 x 3 = 90M/day = 1,042/s, x3 = 3,125; 90M x 1 KB = 90 GB; 400 rounds x 2 steps x 3 = 2,400 events. Correct. Limits (25,000 events on the default Node.js runtime, slower replay past 2,000 events or 1 GB, 240 s replay cap) match `vercel.com/docs/workflows/pricing`; the card omits that the QuickJS runtime with snapshots is exempt (Wk-11).
- eval-platform: 300 x 3 x 5 = 4,500; 4,500 x $0.60 = $2,700; 4,500 x 4 / 45 = 400; 4,500 x 2 MB = 9 GB; pass@5 = 0.98976; pass^5 = 0.07776; 1 - 0.6^5 = 92%; n=10,c=6,k=3 -> 1 - 4/120 = 0.967; 150 trials at 60% Wilson = [52.0%, 67.5%] (card says 52-67, fine). Cost line $0.56 vs $0.78 matches the source post but is not derivable on the card (S-1 / Wk-5).
- support: 100k/30/86,400 = 0.039/s; 7,000 x 3% = 210; 5,500 x 0.5% = 27.5 (these are for 10,000 tickets, see W-5).

## Findings

Format: card id | severity | what is wrong | what it should say, with source.

### wrong

W-1 | `msd-agents-code-review-intake` | wrong | The runnable handler sets the dedupe key in Redis (`redis.set(... nx=True)`) BEFORE `queue.put`. If the enqueue fails (queue down, timeout) the handler returns 5xx, GitHub does not retry on its own, and the later manual redelivery carries the same delivery id, so it is dropped as a duplicate: the review is lost for good. This is exactly the failure the card sells as "不会漏评". | Enqueue first (or put the delivery id inside the same transaction as the job, e.g. insert job row with unique `(repo, pr, head_sha)` and `delivery_id` in one DB transaction), and treat the dedupe key as "job recorded", not "request seen". The run-table unique constraint the card already mentions is the right primary guard; say so in the code.

W-2 | `msd-agents-code-review-posting` | wrong | Step 2 of "重跑不重复": `GET /pulls/{n}/comments` is said to show "线程已被开发者解决或点踩". The REST review-comment object has no resolved state; resolution lives on the review thread and is only readable through GraphQL (`pullRequest.reviewThreads { isResolved isOutdated comments }`). Reactions need a separate reactions call. As written the "已解决 -> 不再打扰" branch of the flowchart cannot be implemented with the API the card names. | Name the GraphQL query (or the `pull_request_review_thread` resolved/unresolved webhook events) as the source of "resolved", and note that GraphQL calls count against the same installation budget. Verify against docs.github.com (REST "Pull request review comments" vs GraphQL `PullRequestReviewThread`). I did not re-fetch this one; it is from the API schema, so treat as "high-confidence, writer to confirm".

W-3 | `msd-agents-multi-surface-streaming` (also the Slack paragraph of `msd-agents-multi-surface-adapters`) | wrong (outdated) | "Slack：不是真正的流。适配器把增量合并成每 1-2 秒一次的 `chat.update`". Slack shipped native streaming for AI apps in Oct 2025: `chat.startStream`, `chat.appendStream`, `chat.stopStream` (stream open at most about 10 minutes, thread replies, restart a new stream for longer answers). An interviewer who has built a Slack agent will know this. | Teach native streaming as the primary path and `chat.update` coalescing as the fallback (and for non-thread contexts); keep the 10-minute cap and "close and reopen a stream" rule. Source: https://docs.slack.dev/reference/methods/chat.startStream/ and https://docs.slack.dev/changelog/2025/10/7/chat-streaming/ (read 2026-12-15 via search result; writer to fetch the pages and confirm limits).

W-4 | `msd-agents-sandbox-service-lifecycle` and `msd-agents-sandbox-service-interview` | wrong (unit mix-up) | The ramp is stated in vCPU per minute ("起步每分钟 150 个 vCPU，每分钟再增加 500，到上限 5,000") and then the interview card answers "租户一次要 5,000 个怎么办" with "每分钟加几百 vCPU". 5,000 is the vCPU/min ceiling, not a sandbox count; 5,000 sandboxes of 2 vCPU is 10,000 vCPU. Re-derived with the pricing page's own schedule (150, 650, 1,150, ... capped at 5,000 per minute): 10,000 vCPU is fully allocated after about 7 minutes (cumulative 11,550 at minute 7). The card never says this, so a reader cannot connect the ramp to the scenario it is answering. | State units each time; add the one-line computation "5,000 sandboxes x 2 vCPU = 10,000 vCPU; at 150 + 500/min that is about 7 minutes, instead of an instant spike". Source: https://vercel.com/docs/sandbox/pricing (read 2026-12-15).

W-5 | `msd-agents-support-interview` | wrong | Bullet 1 sets the scale at "每月 10 万张"; the last 口述 bullet says "解决 70% 答错 3% 是 210 张错单；解决 55% 答错 0.5% 只有约 28 张". At 100,000 tickets/month that is 100,000 x 70% x 3% = 2,100 and 100,000 x 55% x 0.5% = 275. The 210/27.5 figures belong to the 10,000-ticket example in `msd-agents-support-loop-metrics`. The two cards disagree by 10x on the same story. | Either say "每 1 万张" in the interview card or use 2,100 and 275. Same ratio (7.6x) is correct.

### missing

M-1 | `msd-agents-code-review-overview` (and `...-interview` "规模再大 10 倍") | missing | The card computes run concurrency (6,300) and dollars per run but never the model-provider throughput: peak 35 runs/s x 60k input tokens = 2.1M tokens/s = 126M input tokens per minute (before cache), which is 30x the 4M/min quota the investigation card treats as a hard constraint. Nor the sandbox side: 6,300 concurrent runs, each with a sandbox for test runs. The interview answer "瓶颈先是模型额度" is asserted without a number. A staff interviewer asks this in the first five minutes. | Add to the estimate: tokens per minute at peak, the provider tier or multi-provider/own-capacity plan it implies, queueing/backpressure when the quota is hit (priority by plan, drop to summary-only), and sandbox concurrency (only runs that need test validation, e.g. 30%, not all 6,300).

M-2 | `msd-agents-code-review-*` | missing | Large-repo context is the practical hard part and is only one line ("符号索引或 grep"): how the repo is made available (clone vs API fetch per run; at 35 runs/s clones are expensive), caching a bare mirror per installation, index freshness, monorepos. The card says reads go through "API 或 refs/pull/<n>/head" but a 3,000-line PR needs hundreds of file reads; at about 12 requests per review the card's own rate-limit budget ("一次评审约 12 个请求") cannot hold if context is fetched over REST. The two statements conflict. | State the context source (shallow fetch of the head ref into a per-installation cache on the worker, not REST per file) and recompute the API budget: REST is then only for posting and comparing.

M-3 | `msd-agents-code-review-*` | missing | No treatment of customer data policy beyond one interview line: which LLM provider receives customer code, zero-retention terms, per-repo opt-out, regional processing, and that logs hold no code. For a company-wide code-review product this is the first enterprise-security question after fork handling. | One paragraph in `...-intake` or `...-quality-cost`: provider data-handling terms, redaction, retention of diffs/comments, and what is stored in the feedback DB (fingerprints, not code).

M-4 | `msd-agents-investigation-scale` | missing | The sharing lever depends on "是否是平台已知事故 同区域同组件", but nothing says who decides that. In a storm the first N alerts arrive before anyone has declared an incident. Mechanism needed: a cross-team aggregator that counts alerts by (region, component, 5-minute bucket) and flips a "suspected platform incident" flag at a threshold, an internal status feed, and what the first teams do (they pay full cost; later teams reuse). Without it the 8x saving is hand-waved. | Add the detection rule, the cold-start path, and the leakage guard (only platform facts shared; already stated well).

M-5 | `msd-agents-investigation-overview` | missing | Cost per investigation is never stated although "每次排查有成本上限" is a non-functional requirement and the other agent cards compute dollars. Using the card's own tokens at the same assumed prices as the code-review card: 375k input x $3/M + 10k output x $15/M = $1.275 per investigation, $12.75k/day at 10k/day, $3.8k for one 3,000-team storm without sharing. Also the log-store side of the storm: 3,000 teams x 25 steps = 75,000 queries in 5 minutes = 250 queries/s against the log/metrics backend, which the cards never size. | Add both numbers to the estimate and name the log-backend protections (per-team query concurrency, query timeouts, caching of the shared baseline queries).

M-6 | `msd-agents-support-*` | missing | Email intake is named in the question and in the leaf ("chat or email") but email-specific risks are absent: (a) sender spoofing and identity verification before any account-scoped tool is used (an email "from" an account owner is not proof), (b) the email body, quoted threads and attachments are untrusted instructions (injection), (c) threading and reply-to handling for closed tickets. The grounding card binds tools to "当前客户" but never says how the customer is authenticated from a chat or an email. | Add an identity step before scoped tools: logged-in chat session or verified email-to-account match plus step-up for anything account-specific; treat attachments as untrusted content.

M-7 | `msd-agents-durable-workflow-overview` / `...-versioning` | missing | The most common interview probe on a replay engine is concurrency: two workers pick up the same run (duplicate queue message, or a step completion and a timer fire at once) and both append events. Nothing teaches single-writer per run or optimistic append (`append if seq == expected`), lease/visibility on the workflow task, or how event-log storage is partitioned by run id. Also absent: how timers are stored and fired at scale (the overview diagram has a timer service box with no mechanism), and tenant fairness for the queues. | Add one deep-dive section (or fold into the overview data flow): conditional append on `(run_id, seq)`, task lease, partition key = run id, timer wheel/DB index scan for due timers.

M-8 | `msd-agents-background-coding-*` | missing | The leaf stops at "opens a PR" but the interviewer's next questions are: what happens when CI fails or a reviewer comments (agent resumes on the same session from the PR event?), and throughput on the model side: 5,000 tasks x 1.55M tokens = 7.75B tokens/day = 5.4M tokens/min on average, again with no quota discussion (same gap as M-1). The 5,000 concurrent-sandbox claim is also not tied to a quota or to the sandbox-service card's capacity numbers. | Add a short "PR 之后" section (webhook for check failures/review comments restarts the run with the PR as context, bounded rounds) and the token-throughput line.

### weak

Wk-1 | `msd-llm-platform-eval-platform-agent-grading-gate` | weak (the gate cannot do what it claims) | CI gate: "回归集（几十个核心任务，每个跑 5 次）... 成对 bootstrap 给 95% 区间，区间整体低于 -3 个百分点时阻断". Re-derived with python3: per-task noise only, difference SD per task about sqrt(2 x 0.24 / 5) = 0.31; with 50 tasks the 95% half-width is about +/-8.6 pp, with 100 tasks +/-6.1, 30 tasks +/-11.1. Block rule "whole interval below -3" therefore fires only for regressions of roughly 12 pp or more at 50 tasks; to detect a 3 pp regression you need about 400 tasks x 5 trials (half-width 3.0 at 410 tasks). The card's own text says more tasks beat more repeats, but then sets a gate that is blind to the effect size it names. An interviewer will ask "how many tasks do you need for -3 pp?" | Show the calculation on the card; say the small set is a smoke gate (catches large regressions, uses a wider tolerance such as -10 pp) and the nightly large set is what detects small ones; or state the per-gate minimum detectable effect explicitly.

Wk-2 | `msd-agents-support-loop-metrics` / `...-interview` | weak | "每周随机抽 200 张" cannot certify the stated red line. The overview sets "答错率低于 2%". With 200 samples and 4 errors (exactly 2%) the Wilson 95% interval is [0.8%, 5.0%]; 1 error gives [0.09%, 2.8%]. A weekly 200-ticket audit only detects gross failures (e.g. 5%+). | State the audit's detection power, or size it (about 1,500 samples to hold the 95% upper bound under 2% at a true 1% rate) and use stratified sampling oversampling the risky intents; keep 200 as the weekly alarm.

Wk-3 | `msd-agents-multi-surface-overview` section 5 vs `...-adapters` and `...-conversation` | weak (self-contradiction) | Overview: "agent 以自己的身份运行，不冒用用户". Adapters card: "agent 的权限取这个平台用户的，而不是安装者的"; conversation card: "权限按当前发言人判断". These are different models (own identity vs delegated user identity vs intersection). The Vercel source says "own identity; plan-to-permission model". The cards never reconcile them, and an interviewer will ask exactly "whose permissions does a tool call carry?". | Define it once: the agent calls tools with its own service identity, each call carries the acting user, and the permission service grants the intersection (agent scope AND user rights); audit records both.

Wk-4 | `msd-agents-background-coding-evals` | weak | "失败重试在上面再加 30%" is followed by a formula, ($5.25 + $0.22) / 0.6 = $9.12, that does not include the +30%. Either the 30% is already in the 60% success rate (then the sentence is wrong) or the answer should be about $11.9. Also "在上面" is a position reference. | Remove the sentence or apply it; show whether failed attempts cost the same as successful ones.

Wk-5 | `msd-llm-platform-eval-platform-agent-grading-gate` | weak | "每个成功 $0.78，而不是 $0.56": the card shows $2.35 total but never the cost of the three successful trials ($1.68 in the source's table), so $0.56 cannot be derived and looks wrong against $2.35/5 = $0.47. The task spec requires arithmetic shown on the card. | Add "3 次成功共 $1.69 -> $0.56；5 次共 $2.35 / 3 次成功 -> $0.78" (source table: https://vercel.com/blog/agent-evals, read 2026-12-15).

Wk-6 | `msd-agents-durable-workflow-governance` and `...-interview` | weak | "运营方只存密文，运营方看不到客户的明文" holds only if the step and workflow code run in the customer's trust domain (in the Vercel Workflow SDK the SDK encrypts and decrypts inside the customer's deployment; the backend only stores). The generic engine in the overview has "步骤 worker 执行副作用" with no statement of who runs them; if the engine operator runs workers they necessarily see plaintext and the claim is false. The interviewer's first follow-up is "who holds the key and where does decryption happen at replay time?". | Say where workers run, where the key is derived (customer-side or customer-managed KMS), and that replay decrypts in the worker. Source: https://vercel.com/blog/workflow-sdk-5 ("plaintext is decrypted in your deployment or in authorized observability tools").

Wk-7 | `msd-agents-investigation-loop` vs `...-output` | weak | Stop rule requires "至少一个假设被两类独立信号支持并排除一个替代假设", while confidence is "两类以上独立信号一致为高；只有一类信号为中". Under the stop rule a one-signal conclusion can never be reached, so "中" is unreachable except through budget exhaustion, which the loop card says produces "不确定". The two tiers are not connected. | Either allow a medium-confidence conclusion at budget end with a single signal, or drop "中".

Wk-8 | `msd-agents-investigation-loop` | weak | Leaf point "optional sandbox to reproduce" is one clause ("需要复现时开一个沙箱 ... 跑一下"): no statement of what is reproduced (which code at which ref), how repo code and request payloads get in, cost/latency (sandbox start vs the 8 s step budget), or that the repro result is evidence with a ref. | One short paragraph with the flow and its limits.

Wk-9 | `msd-agents-skill-runtime-overview` / `...-scope` | weak | "技能不破坏提示缓存" is argued within a session (append at the end), but the per-session filtered index (30-60 entries by surface, product area, entitlement, role) puts a different block into the system prompt prefix for each entitlement combination, which fragments cross-session prefix caching. The interview question "does per-team filtering cost you cache hits?" is not answered. | State the trade-off: keep the stable prefix first (core rules), the filtered index after it, bucket entitlements into a small number of profiles, or move the index into a first user message.

Wk-10 | `msd-agents-code-review-overview` | weak | Cached-input cost uses read price only (0.1x). Cache writes cost more than normal input on the common providers (about 1.25x for a 5-minute cache), and each slice may be a different prefix; the headline "$0.10 per review" is optimistic. | Add the write premium to the estimate or state it as a simplification.

Wk-11 | `msd-agents-durable-workflow-versioning` | weak | Limits are presented as typical engine behaviour, but the 25,000-event cap and replay slowdown are specific to the default Node.js runtime in Vercel Workflow. The source page says QuickJS runtime with snapshotting replays only events since its last snapshot and is exempt from the cap, which is the more interesting design (snapshot the replay state so cost is not O(n) per resume). The card teaches only child workflows and continue-as-new. | Add "replay snapshot / sticky worker cache" as a third countermeasure, citing https://vercel.com/docs/workflows/pricing (read 2026-12-15).

### unverified

U-1 | `msd-agents-platform-toolset-interview` (and its 出处 fold) | unverified | "有团队把约 17 个专用工具换成一个沙箱里的文件和 shell 工具" is attributed to https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools. The post itself gives no tool count (it says "removed 80%"); "~17" appears only in our own `catalog/raw/company.md` line 168 (counted from the import list). The other numbers (5 queries, 4/5 -> 5/5, 274.8 s -> 77.4 s, 102k -> 61k tokens) do match the post. | Say "removed 80% of tools" and drop 17, or mark it as counted from the post's code sample.

U-2 | `msd-agents-platform-toolset-skills-writes` | unverified | I confirmed FUNCTION_INVOCATION_TIMEOUT = 504, FUNCTION_THROTTLED = 503 (error pages) and the 45-minute build cap (`docs/limits`). NO_RESPONSE_FROM_FUNCTION = 502 and FUNCTION_INVOCATION_FAILED = 500 match their error pages' "Error Code" lines. Not confirmed: "CAA 是否阻止证书签发", "域名被注册商暂停", "路由因读 cookie 变成每次动态渲染" as cost-spike causes, and the claim that a `vercel.json` error "使部署在构建前失败（此时没有构建日志）". | Cite the page for each diagnostic or label them as general experience; the card's 出处 fold lists only the logs page.

U-3 | `msd-agents-code-review-posting` | unverified | GitHub numbers are right where I checked (docs.github.com REST rate limits, read 2026-12-15: installation 5,000/h minimum, +50 per repo/user over 20, cap 12,500; 100 concurrent; 900 points/min per endpoint; 80 content-generating requests/min and 500/h) but the card has no 出处 fold and states them as fact, and "一次 review 请求只算一个内容创建" is not stated on that page. Also the GitHub Enterprise Cloud installation limit (15,000/h) differs from the card's range. | Add an 出处 fold with the GitHub rate-limit page and read date; hedge the "one review = one request" claim or find the doc line.

U-4 | `msd-agents-sandbox-service-*` | unverified | Confirmed against Firecracker `docs/snapshotting/snapshot-support.md` (MAP_PRIVATE memory mapping; snapshot uniqueness section on random numbers, entropy and tokens) and the Vercel Sandbox pricing page. Not confirmed anywhere in the cards: "快照存储约 $0.08/GB 月" is on the page (yes) but "同一快照多次恢复要重新注入熵" is generic advice with no pointer to Firecracker's `random-for-clones.md`; the metering card says each 5 s sample reads vCPU thread CPU time, which is a design choice, not a documented Vercel mechanism, yet sits under an 出处 fold that implies otherwise. | Mark which parts are design inference.

### style

S-1 | `msd-agents-skill-runtime-store` | style | "激活率的定义和度量方法在技能激活可靠性那一组卡里" is a pointer to another card, banned by the self-contained rule. | Define activation rate in one line here ("该用技能的用例中真的加载它的比例").

S-2 | `msd-agents-background-coding-evals` | style | "在上面" (see Wk-4) is positional. Also `msd-agents-code-review-quality-cost` ("都在上面跑") and `msd-agents-sandbox-service-lifecycle` ("它上面的沙箱") use 上面 in the ordinary sense; harmless, but the automated check will flag them. | Reword the first; ignore the others.

S-3 | `msd-agents-code-review-intake` | style | The code block is not runnable (no imports, `redis` and `queue` undefined, `WANTED`, `Job` undefined). The task says run every snippet meant to run. As an illustration it is fine; as a handler with a bug (W-1) it should be labelled pseudo-code or made complete. Same for the `verify` snippet in `msd-agents-investigation-grounding` (fine as illustration, `run_log` and `rec.text` undefined) and `fingerprint` in `...-loop` (needs `import re, hashlib` and a `sample` dict that is never filled: `top_groups` returns `sample[fp]` which does not exist). | Add the imports and fill `sample` in `top_groups`, or mark as sketch.

S-4 | all 全景 cards | style | The step order (overview step 1, deep dives, interview last) follows the genai chat-assistant pattern, but the overview cards use "级别" lines ("中级讲清...") that mention levels: acceptable and useful. No company talk found in any general card; Vercel facts sit only in 出处 folds. `msd-agents-code-review-*`, `-investigation-*`, `-multi-surface-*`, `-support-*`, `-background-coding-*` cards that use Vercel numbers (e.g. 56% activation) are in `skill-runtime`, `toolset`, `sandbox`, `durable-workflow`, `eval` and carry 出处 folds. Cards with Vercel-specific numbers but NO 出处 fold: `msd-agents-skill-runtime-store` (agentskills.io limits), `msd-agents-skill-runtime-scope`, `msd-agents-sandbox-service-network`, `msd-agents-sandbox-service-metering` (pricing figures cited from `docs/sandbox/pricing` in lifecycle only), `msd-agents-sandbox-service-overview`. | Add folds with page and read date where numbers come from a product page.

## Interviewer push-back the cards do not prepare for (by 全景)

- code-review: (1) provider token throughput and quota at 35 runs/s (M-1); (2) how a 40-file PR in a 2 GB monorepo is read (M-2); (3) enterprise data policy (M-3); (4) "what if two apps / two bots review the same PR"; (5) how you measure recall, not just precision (the card admits only proxies).
- investigation: (1) who declares a platform incident (M-4); (2) cost per investigation and log-backend load (M-5); (3) how you correlate with a deployment without just blaming the last deploy (the "排除一个替代假设" rule is there but there is no example); (4) data residency/multi-region for logs.
- sandbox-service: (1) the data plane for `exec`/file I/O into a VM (vsock/agent) and how ports are exposed; (2) networking at 650 hosts (IP allocation, NAT, conntrack limits); (3) memory overcommit and ballooning given the 64 x 4 GB packing assumes none, and host overhead (OS, Firecracker per-VM overhead) means fewer than 64 fit; (4) the 350 warm sandboxes are idle 4 GB each = 1.4 TB RAM, about 5.5 hosts, which is not in the 780-host figure.
- multi-surface: (1) the identity model (Wk-3); (2) SSE fan-out at 3,000 sessions and where the event bus lives (Redis streams? Kafka?) and its ordering/partition key; (3) Slack native streaming (W-3); (4) account-linking CSRF (the one-time link needs a state/nonce bound to the Slack user).
- skill-runtime: cache fragmentation (Wk-9); how a skill that ships scripts is executed (sandbox) and who pays for it; skill dependency/conflict resolution beyond "max 2".
- support: email identity and injection (M-6); the audit power (Wk-2); how "resolved" is declared in chat vs email.
- background-coding: CI/review follow-up loop and model throughput (M-8); merge conflicts when the base moves during a 4-hour run (rebase strategy is not mentioned).
- durable-workflow: concurrent writers and timers (M-7); trust boundary (Wk-6).
- eval-platform: the gate's detection power (Wk-1); judge calibration data size (200 samples vs 95% agreement CI); flaky environment vs model noise.

## The 5 cards to read first (strongest)

1. `msd-agents-investigation-scale` - turns a "light" workload into the real design problem with one computed number (281 minutes), then three levers each with their own arithmetic. Re-derives exactly.
2. `msd-agents-sandbox-service-metering` - the active-CPU versus provisioned-memory economics (97% of idle cost is memory) explains snapshot-and-stop in one table; numbers all re-derive and match the price page.
3. `msd-llm-platform-eval-platform-agent-tasks` - the "impossible request passes by giving up" trap (9 of 10 passes) and the verifier-reads-a-log fix is a concrete, memorable mechanism, accurately sourced.
4. `msd-agents-skill-runtime-activation` - quantifies the weakest link (56% never invoked, 53% -> 79% -> 100%), tells three layered fixes, and keeps the cache rule; every number matches the Vercel post.
5. `msd-agents-investigation-grounding` - verifier code that rejects citations not in the run log, plus the table of what each defence cannot stop; honest about residual failure.

## The 5 weakest (fix first)

1. `msd-agents-support-interview` - 10x inconsistency in the headline number (W-5).
2. `msd-llm-platform-eval-platform-agent-grading-gate` - CI gate blind to its own stated threshold (Wk-1) and underived $0.56 (Wk-5).
3. `msd-agents-code-review-intake` - handler order loses reviews (W-1), not runnable (S-3); and `msd-agents-code-review-posting` - REST cannot read "resolved" (W-2).
4. `msd-agents-multi-surface-streaming` - outdated Slack claim (W-3), plus the identity contradiction across the surface cards (Wk-3).
5. `msd-agents-durable-workflow-governance` - claims operator-blind encryption without saying who runs the workers (Wk-6); the engine overview lacks concurrent-writer handling (M-7).

<details class="pt" markdown="1"><summary>出处</summary>

Checked 2026-12-15: https://vercel.com/blog/agent-evals.md, https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals.md, https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools.md, https://vercel.com/blog/workflow-sdk-5.md, https://vercel.com/docs/logs/runtime.md, https://vercel.com/docs/sandbox/pricing.md, https://vercel.com/docs/workflows/pricing.md, https://vercel.com/docs/errors/FUNCTION_INVOCATION_TIMEOUT.md, FUNCTION_THROTTLED, NO_RESPONSE_FROM_FUNCTION, FUNCTION_INVOCATION_FAILED, https://vercel.com/docs/limits.md (45-minute build), https://raw.githubusercontent.com/firecracker-microvm/firecracker/main/docs/snapshotting/snapshot-support.md, https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api, Slack streaming methods via https://docs.slack.dev/reference/methods/chat.startStream/ (search result only; not fetched). One web search used. Python re-derivations: Wilson intervals, ramp schedule, gate half-widths, token and dollar arithmetic.

</details>
