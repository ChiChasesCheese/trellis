# Unit `ai-eng-rest`: ai-eng t01, t03, t05, t06, t07, t08, t12

Nodes you own: every node whose id starts with `ai-eng:t01`, `ai-eng:t03`, `ai-eng:t05`, `ai-eng:t06`, `ai-eng:t07`, `ai-eng:t08`, `ai-eng:t12` (and only those).
Leaves to fill: 21. Points to teach: 49.

## E1 · W5 · thin · home `ai-eng:t05.evals-evaluate-debug-change`

**Interviewer question:** You are asked to make an agent reliable. Where do you start measuring?

**A strong answer contains (all points):**
- Read real traces first (error analysis), name the failure modes, then build evals for the modes that matter; do not start from generic metrics
- Three levels: deterministic checks (0 LLM calls), single-decision evals (1 call), end-to-end tasks (2+); keep most tests cheap
- A task needs an instruction, a fixed starting environment, a verifier and ideally a known-good solution
- Vercel's pyramid post makes the same split and runs trials concurrently in sandboxes

**Points no card teaches yet (write these):**
- *mentioned*: A task needs an instruction, a fixed starting environment, a verifier and ideally a known-good solution

**Existing cards to read first (do not duplicate):** `ai-eng:aie-error-analysis-how` `ai-eng:aie-eval-three-layers` `ai-eng:aie-eval-three-layers-assign` `ai-eng:aie-evals-three-loops`

**Requires:** T8 · **Evidence:** blog-evals (read 2026-12-15)

## E2 · W5 · thin · home `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec`

**Interviewer question:** Do you grade an agent on its final result or on its steps?

**A strong answer contains (all points):**
- Both: outcome (end state in the environment) for success, transcript (tool calls, order) for diagnosis and for rules like 'never ran destructive command'
- Score each constraint separately; a trial passes only if all pass, so a failed trial shows what broke
- An early wrong step corrupts everything after it, so grade steps as well as the whole
- Prefer verifiable outcomes (tests pass, query returns expected rows) over judge opinions

**Points no card teaches yet (write these):**
- *absent*: Score each constraint separately; a trial passes only if all pass, so a failed trial shows what broke
- *mentioned*: An early wrong step corrupts everything after it, so grade steps as well as the whole

**Existing cards to read first (do not duplicate):** `ai-eng:aie-agent-evals-outcome-passk` `ai-literacy:ail-agents-reliability-trajectories` `ai-eng:aie-code-assertions-functional`

**Requires:** E1 · **Evidence:** blog-evals (2026-12-15)

## E3 · W5 · thin · home `ai-eng:t05.eval-statistical-power-sample-size-confidence-in`

**Interviewer question:** Your agent passed 4 of 5 runs. Is it reliable? Explain pass@k and pass^k.

**A strong answer contains (all points):**
- pass@k: at least one success in k tries (can it do it at all); pass^k: all k succeed (can you rely on it); with p=0.75, pass^4 is about 32%
- Five trials that all pass mean 'no failure seen yet', not 'never fails'; confidence intervals on small n are wide
- Look per task: an average can hide a task that always fails
- Cost per success must include the failed trials you paid for

**Points no card teaches yet (write these):**
- *mentioned*: Look per task: an average can hide a task that always fails
- *absent*: Cost per success must include the failed trials you paid for

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-agents-reliability-pass-at-k` `ai-literacy:ail-agents-reliability-challenge` `ai-eng:aie-eval-sample-size-ci` `ai-eng:aie-regression-noise`

**Requires:** E2 · **Evidence:** blog-evals (2026-12-15)

## E4 · W5 · missing · home `ai-eng:t05.eval-code-review-agent`

**Interviewer question:** How do you evaluate an AI code reviewer?

**A strong answer contains (all points):**
- Ground truth: PRs with known, human-confirmed defects (historical bugs, injected bugs, past review comments that were accepted)
- Metrics: precision (share of comments that are real issues; false positives destroy trust), recall on known defects, severity-weighted, comments per PR, and acceptance rate of suggested fixes
- Verify suggestions mechanically: does the proposed patch apply and do tests and type checks pass
- Control noise: dedupe across pushes, cap comments, track 'resolved without change' as a negative signal
- Judge with an LLM only after calibrating against human labels; reviewers asked to 'find problems' always find something

**Points no card teaches yet (write these):**
- *absent*: Ground truth: PRs with known, human-confirmed defects (historical bugs, injected bugs, past review comments that were accepted)
- *absent*: Metrics: precision (share of comments that are real issues; false positives destroy trust), recall on known defects, severity-weighted, comments per PR, and acceptance rate of suggested fixes
- *absent*: Verify suggestions mechanically: does the proposed patch apply and do tests and type checks pass
- *mentioned*: Control noise: dedupe across pushes, cap comments, track 'resolved without change' as a negative signal
- *mentioned*: Judge with an LLM only after calibrating against human labels; reviewers asked to 'find problems' always find something

**Existing cards to read first (do not duplicate):** `ai-dev:aid-reviewer-noise` `ai-eng:aie-judge-biases-exam`

**Known problems in cited cards (report, do not fix):** `ai-dev:aid-reviewer-noise`: About how a human should use a reviewer's output, not how to evaluate a reviewer; the 'always finds something' point is the only overlap.; `ai-dev:aid-reviewer-fresh`: About using a fresh-context reviewer; not about evaluating one.

**Requires:** E3 · **Evidence:** JD About; agent-pr; inference

## E5 · W5 · thin · home `ai-eng:t05.eval-investigation-agent`

**Interviewer question:** How do you evaluate an incident-investigation agent?

**A strong answer contains (all points):**
- Replay historical incidents with known root cause and the data as it existed at alert time (no leakage from later logs)
- Score: was the true cause in the top-k hypotheses, are cited log lines and metrics real and relevant, time and cost to a conclusion, did it stay read-only
- Count unsupported claims (stated cause with no evidence) separately from wrong claims
- Also test 'no problem' and 'cannot tell' cases: the agent must say it does not know
- Keep regressions: every miss in production becomes a replayable case

**Points no card teaches yet (write these):**
- *absent*: Replay historical incidents with known root cause and the data as it existed at alert time (no leakage from later logs)
- *absent*: Score: was the true cause in the top-k hypotheses, are cited log lines and metrics real and relevant, time and cost to a conclusion, did it stay read-only
- *absent*: Count unsupported claims (stated cause with no evidence) separately from wrong claims
- *mentioned*: Also test 'no problem' and 'cannot tell' cases: the agent must say it does not know

**Existing cards to read first (do not duplicate):** `ai-eng:aie-traces-to-eval-set`

**Requires:** E3 · **Evidence:** inference; JD D1

## G2 · W5 · thin · home `ai-eng:t06.direct-indirect-prompt-injection`

**Interviewer question:** A review or investigation agent reads attacker-controlled text (a PR diff from a fork, a stack trace with user input, a README). How do you keep it safe?

**A strong answer contains (all points):**
- Everything the agent ingests is hostile: PR title and body, code comments, test fixtures, dependency docs, log lines that contain request bodies or headers, even AGENTS.md in a fork
- Break the trifecta: run the analysis in a sandbox with no secrets, no or allowlisted network and read-only repository tokens; only a narrow, validated channel posts the comment
- Treat repo guidelines as context, not instructions (Vercel Code Review does this explicitly); never let content grant tools
- Output handling: do not render model-written links or images that can leak data; escape markdown
- Log which content influenced an action so incidents can be traced

**Points no card teaches yet (write these):**
- *absent*: Log which content influenced an action so incidents can be traced

**Existing cards to read first (do not duplicate):** `ai-dev:aid-injection-repos` `ai-eng:aie-output-exfil-channels` `ai-dev:aid-trifecta-break` `ai-literacy:ail-agents-security-attack-scenario`

**Known problems in cited cards (report, do not fix):** `ai-eng:aie-output-exfil-channels`: Teaches image/link exfiltration to a browser, not network egress from a sandbox; right for point 4 only.

**Requires:** G1, S3 · **Evidence:** agent-pr (2026-12-15); inference

## Q1 · W5 · thin · home `ai-eng:t12.good-ai-interaction`

**Interviewer question:** What makes an AI interaction feel good, and how would you build one without a designer?

**A strong answer contains (all points):**
- Fast first feedback and visible progress; show the work that builds trust (what it looked at) without flooding the user
- Make the next action obvious: accept, edit, undo; reversible by default
- Expose uncertainty honestly and offer an easy way to correct the agent
- Collect feedback in the flow (accept/reject, thumbs, edits) and read implicit signals
- Defensive UX: assume it will be wrong sometimes and make errors cheap

**Points no card teaches yet (write these):**
- *mentioned*: Fast first feedback and visible progress; show the work that builds trust (what it looked at) without flooding the user

**Existing cards to read first (do not duplicate):** `ai-eng:aie-defensive-ux-principles` `ai-eng:aie-defensive-ux-redesign` `ai-eng:aie-feedback-design-collect`

**Requires:** U2 · **Evidence:** JD R3

## Q3 · W5 · thin · home `ai-eng:t08.quality-metrics-business-metrics`

**Interviewer question:** How would you measure whether the agent is working?

**A strong answer contains (all points):**
- Outcome metrics: issue resolved, time to diagnosis, suggestions accepted, tickets resolved without a human, escalation rate
- Quality guardrails: wrong-answer rate, false-positive review comments, unsafe-action attempts, user corrections
- Efficiency: cost and latency per task; cost per success including failures
- Read quality and business metrics together; leading indicators from implicit feedback
- Segment by task type and customer; averages hide failing slices

**Points no card teaches yet (write these):**
- *mentioned*: Efficiency: cost and latency per task; cost per success including failures

**Existing cards to read first (do not duplicate):** `ai-eng:aie-quality-vs-business-metrics` `ai-eng:aie-feedback-explicit-implicit` `ai-eng:aie-feedback-signal-interpretation`

**Requires:** E3 · **Evidence:** inference; JD About 'resolves the majority'

## R3 · W5 · thin · home `ai-eng:t03.agentic-retrieval-graphrag`

**Interviewer question:** How should an agent find the relevant code in a large repository: embeddings, grep, a code graph, or all three?

**A strong answer contains (all points):**
- Chunk code by syntax (functions, classes) with path and symbol metadata, not fixed character windows
- Embeddings help for 'where is X handled' phrased in prose; grep/glob/AST search is exact and cheap for symbols and strings; call graphs answer 'who calls this'
- Agentic retrieval: give the agent search tools and let it iterate (search, read, follow imports) rather than one-shot top-k; this is how coding agents work
- Keep the index fresh on every push; stale code retrieval gives confidently wrong reviews
- For code review the primary context is the diff plus the surrounding files and tests it touches

**Points no card teaches yet (write these):**
- *mentioned*: Chunk code by syntax (functions, classes) with path and symbol metadata, not fixed character windows
- *mentioned*: Embeddings help for 'where is X handled' phrased in prose; grep/glob/AST search is exact and cheap for symbols and strings; call graphs answer 'who calls this'
- *absent*: For code review the primary context is the diff plus the surrounding files and tests it touches

**Existing cards to read first (do not duplicate):** `ai-eng:aie-chunking-strategies` `ai-eng:aie-agentic-retrieval-graphrag` `ai-eng:aie-index-freshness-update` `ai-literacy:ail-use-rag-where-it-breaks`

**Requires:** R2, C2 · **Evidence:** JD 'reviews code with deep production context'; inference

## R4 · W5 · thin · home `ai-eng:t03.retrieval-logs-metrics`

**Interviewer question:** How does an agent retrieve from logs and metrics, which are not documents?

**A strong answer contains (all points):**
- Retrieval here is a structured query, not similarity: filter by time window around the alert, deployment id, route, status, level; aggregate before reading
- Reduce volume with fingerprints: normalise numbers, ids and timestamps out of messages, group identical templates, count, show first/last seen and one example
- Compare windows (now versus same time yesterday; before versus after a deploy) to separate new problems from background noise
- Use metrics for 'when and how big', logs for 'what', traces for 'where in the request'
- Cap results, say what was omitted, and let the agent narrow the query iteratively

**Points no card teaches yet (write these):**
- *absent*: Retrieval here is a structured query, not similarity: filter by time window around the alert, deployment id, route, status, level; aggregate before reading
- *absent*: Reduce volume with fingerprints: normalise numbers, ids and timestamps out of messages, group identical templates, count, show first/last seen and one example
- *absent*: Compare windows (now versus same time yesterday; before versus after a deploy) to separate new problems from background noise
- *absent*: Cap results, say what was omitted, and let the agent narrow the query iteratively

**Existing cards to read first (do not duplicate):** `k8s:k8s-observability-signals-notes` `sr-craft:src-effective-troubleshooting`

**Requires:** C2 · **Evidence:** JD About; inference; obs (2026-12-15)

## U1 · W5 · thin · home `ai-eng:t12.streaming`

**Interviewer question:** Stream a model's answer to a browser: protocol, partial structures, cancel and reconnect.

**A strong answer contains (all points):**
- Server-sent events: chunked response of typed JSON frames ending with [DONE]; AI SDK's UI message stream has lifecycle (start, start-step, finish), text-start/delta/end, tool-input-start/delta/available, tool-output-available, approval request/response, error, abort
- Parse incrementally: buffer partial frames and partial JSON, key text parts by id, handle a retry that resets output since the last step boundary
- Cancel: client abort propagates to the model call and tool work; avoid paying for abandoned generations
- Reconnect: SSE supports last-event-id style resume; a durable run needs an offset-based stream the client can re-attach to (the AI SDK page does not document resumable streams)
- Proxies and buffering can break streaming; keep-alive and timeouts

**Points no card teaches yet (write these):**
- *absent*: Parse incrementally: buffer partial frames and partial JSON, key text parts by id, handle a retry that resets output since the last step boundary

**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-realtime-updates-n07-sse` `ml-system-design:msd-llm-platform-inference-service-streaming` `system-design:hi-c-sd-realtime-updates-b02-sse-wire` `system-design:hi-c-sd-realtime-updates-x04-sse-resume` `bagu:bagu-websocket-push-3-sse-vs-ws` `system-design:hi-c-sd-chatgpt-n14-cancel-run`

**Known problems in cited cards (report, do not fix):** `ml-system-design:msd-llm-platform-inference-service-streaming`: States an SSE stream cannot be resumed (engine keeps no replay), which is the opposite of the durable offset-based stream P4 asks for; correct for a bare inference server, but a reader must not take it as the agent answer.; `ml-system-design:msd-serving-architecture-sync-async-stream`: Cited for streaming but only chooses sync/async/stream by latency; says nothing on partial parsing, cancel or reconnect.

**Requires:** F1 · **Evidence:** aisdk-stream (read 2026-12-15)

## U4 · W5 · missing · home `ai-eng:t12.slack`

**Interviewer question:** Build the agent into Slack. What are the constraints and the design?

**A strong answer contains (all points):**
- Receive events over HTTP, verify the signing secret, answer within Slack's short ack window and do the work asynchronously (a durable workflow) while posting a working status
- Thread is the unit of context and of team scope (Vercel: one team per thread, cannot switch); thread messages from many people are context, not authority
- Identity: link Slack user to product user with OAuth (Sign in with Vercel); approvals only by the requester or an authorised team member; plans expire
- Format: concise, split long results, charts and tables as extra messages; no replies in externally shared channels; ignore edits that add a mention
- Interrupt with a stop command; sign-out command; rate limits

**Points no card teaches yet (write these):**
- *absent*: Receive events over HTTP, verify the signing secret, answer within Slack's short ack window and do the work asynchronously (a durable workflow) while posting a working status
- *absent*: Format: concise, split long results, charts and tables as extra messages; no replies in externally shared channels; ignore edits that add a mention
- *absent*: Interrupt with a stop command; sign-out command; rate limits

**Requires:** U1, G3, D5 · **Evidence:** agent-slack (read 2026-12-15); wf (Chat SDK requestApproval)

## U6 · W5 · missing · home `ai-eng:t12.one-agent-many-surfaces`

**Interviewer question:** One agent, many surfaces. How do you structure it so dashboard, Slack and CLI stay consistent?

**A strong answer contains (all points):**
- One agent core with a session model and a durable run; thin adapters per surface translate events to messages, buttons or terminal output
- A shared permission and approval model; surface-specific capabilities (buttons, files) declared, not assumed
- Context sources differ per surface (dashboard page context, Slack thread, CLI working directory); make them explicit inputs
- Hand off between surfaces (Slack to a Code channel); one trace format

**Points no card teaches yet (write these):**
- *absent*: One agent core with a session model and a durable run; thin adapters per surface translate events to messages, buttons or terminal output
- *absent*: A shared permission and approval model; surface-specific capabilities (buttons, files) declared, not assumed
- *absent*: Context sources differ per surface (dashboard page context, Slack thread, CLI working directory); make them explicit inputs
- *absent*: Hand off between surfaces (Slack to a Code channel); one trace format

**Requires:** U4, G4, D1 · **Evidence:** JD About; blog-eve (2026-12-15)

## F3 · W4 · thin · home `ai-eng:t06.structured-outputs-constrained-decoding-guardrai`

**Interviewer question:** How do you get an LLM to return JSON your code can parse, and what still goes wrong?

**A strong answer contains (all points):**
- Three levels: ask in the prompt; JSON mode; schema-constrained decoding (the sampler masks tokens that would break the grammar); tool-call arguments are the same idea
- Constrained decoding guarantees syntax, not meaning: a valid enum value can still be the wrong one
- Still validate in code (pydantic) and on failure send the validation error back as feedback for one or two retries
- Truncation at max_tokens and refusals produce invalid or empty output; handle both explicitly

**Points no card teaches yet (write these):**
- *mentioned*: Still validate in code (pydantic) and on failure send the validation error back as feedback for one or two retries
- *mentioned*: Truncation at max_tokens and refusals produce invalid or empty output; handle both explicitly

**Existing cards to read first (do not duplicate):** `ai-eng:aie-structured-outputs-four-layers` `ai-eng:aie-structured-outputs-json-mode` `ai-literacy:ail-use-structured-output-constrained-decoding` `python:craft-validated-construction-5-parse-dont-validate`

**Known problems in cited cards (report, do not fix):** `python:craft-validated-construction-5-parse-dont-validate`: Teaches parse-at-the-boundary with a plain dict, not validating LLM output with pydantic or feeding the validation error back to the model for a retry; weak fit for point 3.; `ai-eng:aie-structured-outputs-json-mode`: Truncation at max_tokens taught; refusals producing empty output are not mentioned anywhere (grep found only RAG/safety refusals).

**Requires:** F1 · **Evidence:** JD B2 'prompt engineering'; inference

## G3 · W4 · thin · home `ai-eng:t06.excessive-agency-least-privilege`

**Interviewer question:** The agent acts on behalf of a user in a multi-user team. How do you scope its authority?

**A strong answer contains (all points):**
- Use the caller's own permissions as the ceiling, never a super-user token; Vercel Agent starts from the user's Vercel access and the selected team; for GitHub it uses the app installation's access
- Scope each action: specific resource, operation and time; tokens short-lived and audited; permissions expire when the plan ends
- In a shared channel, thread messages are context, not authorisation: only the requester or an authorised team member may approve
- Delegation standards (OAuth token exchange, on-behalf-of) exist for this; the sibling Agent Auth role is about issuing such credentials

**Points no card teaches yet (write these):**
- *mentioned*: Scope each action: specific resource, operation and time; tokens short-lived and audited; permissions expire when the plan ends
- *absent*: In a shared channel, thread messages are context, not authorisation: only the requester or an authorised team member may approve
- *absent*: Delegation standards (OAuth token exchange, on-behalf-of) exist for this; the sibling Agent Auth role is about issuing such credentials

**Existing cards to read first (do not duplicate):** `ai-eng:aie-excessive-agency` `ai-eng:aie-excessive-agency-audit`

**Known problems in cited cards (report, do not fix):** `system-design:hi-sdx-sec-mtls-tokens`: About service-to-service mTLS plus tokens; it does not teach delegation or on-behalf-of authority for an agent. Weak match.

**Requires:** G1, T7 · **Evidence:** agent-perm, agent-slack (2026-12-15); SIB:AUTH

## O3 · W4 · thin · home `ai-eng:t07.latency-ttft-tpot-end-to-end`

**Interviewer question:** Where does the time go in an agent run, and how do you make it feel fast?

**A strong answer contains (all points):**
- Wall-clock = sum of model calls (TTFT plus decode) plus tool latency plus queueing; sequential steps multiply it
- Reduce: parallel independent tool calls, caching, smaller models, shorter outputs, fewer round trips
- Perceived speed: stream tokens and progress, show tool activity, return partial findings early
- Look at p95/p99, not the mean

**Points no card teaches yet (write these):**
- *mentioned*: Wall-clock = sum of model calls (TTFT plus decode) plus tool latency plus queueing; sequential steps multiply it

**Existing cards to read first (do not duplicate):** `ai-eng:aie-latency-decomposition` `ai-eng:aie-latency-percentiles` `llm-inference:li-metrics-latency-throughput-definitions-hand-calc`

**Requires:** O2 · **Evidence:** inference

## U2 · W4 · thin · home `ai-eng:t12.progress-and-approvals`

**Interviewer question:** How should a chat UI show tool calls, long-running work and approvals?

**A strong answer contains (all points):**
- Render typed parts: text, reasoning, tool call (running, done, failed), approval request with the exact action and Approve/Deny, sources
- Show progress for slow work and collapse detail by default; let users open the evidence
- Approval UI must show target and effect; expiry and who may approve
- Show stop/interrupt; keep the transcript after refresh

**Points no card teaches yet (write these):**
- *absent*: Render typed parts: text, reasoning, tool call (running, done, failed), approval request with the exact action and Approve/Deny, sources
- *absent*: Show progress for slow work and collapse detail by default; let users open the evidence
- *absent*: Approval UI must show target and effect; expiry and who may approve

**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-chatgpt-n14-cancel-run`

**Requires:** U1, G4 · **Evidence:** aisdk-stream, aisdk-agents (2026-12-15)

## E8 · W3 · thin · home `ai-eng:t05.regression-tests-ci-gate`

**Interviewer question:** How do you run a thousand agent trials safely and cheaply?

**A strong answer contains (all points):**
- Each trial in a fresh isolated environment with identical starting state (sandbox from a snapshot) so trials do not contaminate each other
- Run concurrently with a cap; route model calls through a gateway for one key, one budget and spend-per-success
- Store transcripts durably for analysis; use reader agents to summarise failures, then confirm by hand
- Vercel's pattern: Harbor on Sandbox, AI Gateway for models, Blob for traces

**Points no card teaches yet (write these):**
- *mentioned*: Run concurrently with a cap; route model calls through a gateway for one key, one budget and spend-per-success
- *absent*: Store transcripts durably for analysis; use reader agents to summarise failures, then confirm by hand

**Existing cards to read first (do not duplicate):** `ai-eng:aie-agent-evals-outcome-passk`

**Requires:** E1, S5 · **Evidence:** blog-evals (2026-12-15)

## F4 · W3 · thin · home `ai-eng:t01.embedding`

**Interviewer question:** What is an embedding, what is it good for in an agent product, and what can it not do?

**A strong answer contains (all points):**
- A model maps text to a vector so that similar meaning gives nearby vectors; search is nearest-neighbour by cosine or dot product
- Good for fuzzy matching of questions to docs, dedup of similar errors or tickets, clustering
- Bad at exact identifiers (error codes, request ids, version numbers) and at negation; pair with keyword search
- Index must be rebuilt or updated when the corpus changes, and the embedding model fixes the vector space

**Points no card teaches yet (write these):**
- *mentioned*: Good for fuzzy matching of questions to docs, dedup of similar errors or tickets, clustering

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-use-vector-search-embedding-model` `ai-eng:aie-hybrid-search-why` `ai-eng:aie-index-freshness-update` `ai-literacy:ail-use-vector-search-where-it-fails`

**Requires:** F1 · **Evidence:** JD B2 'retrieval augmented generation (RAG)'

## U3 · W3 · missing · home `ai-eng:t12.generative-ui`

**Interviewer question:** Generative UI: when should the agent return structured data that the client renders as components instead of text?

**A strong answer contains (all points):**
- Stream typed data parts (custom data-* types) the front end maps to components: charts for metrics, log tables, diff views
- Use when output is naturally tabular or visual (error rate over time) or needs interaction (confirm button)
- Validate the schema; fall back to text; do not render untrusted HTML or links

**Points no card teaches yet (write these):**
- *absent*: Stream typed data parts (custom data-* types) the front end maps to components: charts for metrics, log tables, diff views
- *absent*: Use when output is naturally tabular or visual (error rate over time) or needs interaction (confirm button)
- *absent*: Validate the schema; fall back to text; do not render untrusted HTML or links

**Requires:** U2, F3 · **Evidence:** aisdk-stream; agent-slack (charts, log tables, PR diff views as separate Slack messages)

## U5 · W3 · thin · home `ai-eng:t12.cli`

**Interviewer question:** What changes when the same agent runs in a CLI?

**A strong answer contains (all points):**
- Interactive TTY versus non-interactive: streaming text, spinners, approval prompts versus flags and exit codes
- Machine-readable output (--json) because other agents and scripts call the CLI; Vercel CLI exposes logs, metrics, curl --trace and docs/kb search in JSON for coding agents
- Auth by device or token flow; secrets in the keychain
- Idempotent commands and clear errors

**Points no card teaches yet (write these):**
- *absent*: Auth by device or token flow; secrets in the keychain
- *absent*: Idempotent commands and clear errors

**Existing cards to read first (do not duplicate):** `ai-dev:aid-headless-batch`

**Requires:** U1 · **Evidence:** obs, agent (2026-12-15)

