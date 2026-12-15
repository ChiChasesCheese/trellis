# Unit `ai-eng-agent`: ai-eng t04 agent engineering (not the sandbox), t11

Nodes you own: every node whose id starts with `ai-eng:t04`, `ai-eng:t11` except the children of `t04.agent-sandbox-execution-environment` (another unit owns those).
Leaves to fill: 13. Points to teach: 35.

## C2 · W5 · thin · home `ai-eng:t04.context-engineering`

**Interviewer question:** A tool returns 40 MB of logs. How do you let the agent use them without blowing the window?

**A strong answer contains (all points):**
- Never return raw: tools take filters (time range, deployment id, route, status, level, text query) and return counts and a bounded sample first
- Aggregate before reading: group by error fingerprint, show top N with counts, first/last seen, one example each
- Return a handle plus a summary; a second tool pages or greps the handle on demand; hard byte cap with an explicit 'truncated, N more' marker
- Redact secrets before the text reaches the model (G6)
- Alternative: write the data into a sandbox file and let the agent grep it, so it never enters the window (d0 pattern)

**Points no card teaches yet (write these):**
- *mentioned*: Never return raw: tools take filters (time range, deployment id, route, status, level, text query) and return counts and a bounded sample first
- *absent*: Aggregate before reading: group by error fingerprint, show top N with counts, first/last seen, one example each
- *mentioned*: Return a handle plus a summary; a second tool pages or greps the handle on demand; hard byte cap with an explicit 'truncated, N more' marker
- *mentioned*: Redact secrets before the text reaches the model (G6)
- *mentioned*: Alternative: write the data into a sandbox file and let the agent grep it, so it never enters the window (d0 pattern)

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-use-context-engineering-four-techniques` `ai-literacy:ail-use-tool-calling-failure-modes` `ai-eng:aie-mcp-token-bloat`

**Known problems in cited cards (report, do not fix):** `ai-eng:aie-logging-privacy-retention`: Redaction is taught for logs and inputs before storage, not for tool output on its way into the model; points toward G5 more than C2.

**Requires:** C1, T5 · **Evidence:** JD D1/D3 'answers … with the authority of someone who has read the logs'

## D5 · W5 · thin · home `ai-eng:t04.human-in-the-loop-approval-escalation`

**Interviewer question:** The agent needs a human's approval, hours or days later. How does a durable workflow wait, and what must you check when it resumes?

**A strong answer contains (all points):**
- Create a hook or webhook with a token and await it; the workflow suspends and consumes no compute; sleep() works the same way for timers
- Race the approval against a timeout (Promise.race with sleep in the JS API) and define what happens on timeout (leave pending, do not act)
- The token routes the payload but does not authenticate the sender: verify the approver's identity and authority for this action, and that the request still matches what they reviewed
- Record the approval separately from the execution
- Same idea as Temporal signals; edge cases: signals to finished workflows, duplicates

**Points no card teaches yet (write these):**
- *absent*: Race the approval against a timeout (Promise.race with sleep in the JS API) and define what happens on timeout (leave pending, do not act)
- *absent*: The token routes the payload but does not authenticate the sender: verify the approver's identity and authority for this action, and that the request still matches what they reviewed
- *mentioned*: Record the approval separately from the execution

**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-temporal-y02-signal-semantics` `system-design:hi-c-sd-multi-step-processes-n09-temporal-deployment` `ai-eng:aie-hitl-approval-points`

**Known problems in cited cards (report, do not fix):** `ai-eng:aie-hitl-approval-points`: About when to ask a human, not how a durable workflow waits for one.

**Requires:** D2 · **Evidence:** wf-con 'Hook' and FAQ (2026-12-15)

## G4 · W5 · thin · home `ai-eng:t04.human-in-the-loop-approval-escalation`

**Interviewer question:** Design the approval flow for an agent that can change production resources.

**A strong answer contains (all points):**
- Read-only by default; reads auto-approved; any write to production resources needs a plan that lists exact targets, operations, scopes and risk
- Approval covers only that plan; a follow-up that changes target or operation produces a new plan; approvals expire; one decision per plan
- Show the diff or effect, not a description; avoid approval fatigue by letting low-risk, reversible actions pass inside a boundary
- Audit trail naming the human, the plan and the system event; secrets are never echoed
- Vercel's design choice to examine: creating a GitHub PR needs no plan approval because it is reviewable and reversible

**Points no card teaches yet (write these):**
- *mentioned*: Read-only by default; reads auto-approved; any write to production resources needs a plan that lists exact targets, operations, scopes and risk
- *absent*: Approval covers only that plan; a follow-up that changes target or operation produces a new plan; approvals expire; one decision per plan
- *absent*: Audit trail naming the human, the plan and the system event; secrets are never echoed

**Existing cards to read first (do not duplicate):** `ai-eng:aie-hitl-approval-points` `ai-eng:aie-hitl-approval-fatigue` `bagu:bagu-tool-calling-mcp-3-write-tools` `low-level-design:ai-risks-read-only-role`

**Requires:** T7, G3 · **Evidence:** agent-perm (read 2026-12-15)

## T5 · W5 · thin · home `ai-eng:t04.tool-design-agent-computer-interface`

**Interviewer question:** How do you design a tool for an agent? What makes models call tools badly?

**A strong answer contains (all points):**
- Name and description are the documentation the model reads; state when to use it, preconditions, and what it returns
- Narrow, typed parameters with enums beat free text; a fat 'run_sql' invites over-reach
- Return concise, relevant, identifiable results (ids the next call can use), not raw dumps
- Failure types: invalid tool, invalid parameters (schema catches), valid call with wrong values (hardest)
- Fewer, well-separated tools beat many overlapping ones

**Points no card teaches yet (write these):**
- *mentioned*: Return concise, relevant, identifiable results (ids the next call can use), not raw dumps

**Existing cards to read first (do not duplicate):** `ai-eng:aie-tool-function-calling` `ai-eng:aie-tool-failure-modes` `ai-literacy:ail-use-tool-calling-failure-modes` `ai-literacy:ail-use-tool-calling-challenge` `bagu:bagu-tool-calling-mcp-5-tool-registry`

**Requires:** T2 · **Evidence:** JD D3

## T7 · W5 · thin · home `ai-eng:t04.tool-idempotency-permissions-side-effect`

**Interviewer question:** Which tools may the agent run on its own and which need approval? How do side effects survive retries?

**A strong answer contains (all points):**
- Tier by reversibility: read (auto), reversible write (auto or one-click), irreversible or costly write (explicit approval showing exact target)
- Anything that can be retried or replayed (loop retry, workflow step retry) needs an idempotency key or a check-then-act guard
- Timeout means 'unknown', not 'failed': query the outcome before redoing
- Chi's payments background applies directly: idempotency keys, unknown outcome and reconciliation

**Points no card teaches yet (write these):**
- *mentioned*: Chi's payments background applies directly: idempotency keys, unknown outcome and reconciliation

**Existing cards to read first (do not duplicate):** `ai-eng:aie-tool-side-effect-tiers` `ai-eng:aie-tool-idempotency-retry` `ai-eng:aie-hitl-approval-points` `python:craft-idempotency-key-stores-result-1-claim-run-store` `bagu:bagu-tool-calling-mcp-3-write-tools` `low-level-design:lcp-tool-call-agent-reflection-irreversible-restart` `bagu:bagu-timeout-unknown-4-no-support` `system-design:hi-x-unknown-outcome-and-reconciliation-2-compare`

**Requires:** T5 · **Evidence:** JD D1 'taking real actions on your behalf'

## D6 · W4 · thin · home `ai-eng:t04.durable-execution-checkpoint`

**Interviewer question:** You deploy new code while runs are in flight. What happens to them?

**A strong answer contains (all points):**
- Replay needs the same code that wrote the history, so a changed workflow can break old runs
- Options: pin each run to the deployment that started it (Vercel default: skew protection), version the workflow, or migrate
- Rolling back does not stop runs pinned to the bad deployment; cancel them explicitly, and runs on a deleted deployment never finish
- Check which deployments still consume compute

**Points no card teaches yet (write these):**
- *absent*: Rolling back does not stop runs pinned to the bad deployment; cancel them explicitly, and runs on a deleted deployment never finish
- *absent*: Check which deployments still consume compute

**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-multi-step-processes-x05-deploy-workflow-change`

**Requires:** D2 · **Evidence:** wf-con 'Skew Protection' (2026-12-15)

## D9 · W4 · thin · home `ai-eng:t04.durable-execution-checkpoint`

**Interviewer question:** A worker's lease expires but the old worker is still running. How do you stop two workers from writing?

**A strong answer contains (all points):**
- A lease alone is not mutual exclusion: a paused or partitioned worker can wake after expiry and write stale results
- Fencing token: a monotonically increasing number issued with each lease; the storage layer rejects writes carrying an older token, so the check lives where the write happens
- Database lease table as a task queue: claim with a conditional update, renew while working, expire and requeue; at-least-once delivery means steps must be idempotent
- Explicit run states (planning, awaiting approval, executing, result unknown) make recovery after a crash a lookup, not a guess

**Points no card teaches yet (write these):**
- *mentioned*: Explicit run states (planning, awaiting approval, executing, result unknown) make recovery after a crash a lookup, not a guess

**Existing cards to read first (do not duplicate):** `system-design:hi-c-sd-dealing-with-contention-b02-fencing-token` `system-design:hi-c-sd-long-running-tasks-y04-db-lease-fencing` `system-design:hi-c-sd-long-running-tasks-b01-lease-queue`

**Requires:** D2 · **Evidence:** CATALOG A4 (4 first-hand reports); inference for Vercel

## M3 · W4 · thin · home `ai-eng:t04.mcp`

**Interviewer question:** Live coding: write a small MCP server in Python that exposes two tools. What must it get right?

**A strong answer contains (all points):**
- Declare tools with names, descriptions and JSON-schema input; return structured content and mark errors as errors rather than throwing transport faults
- Choose transport: stdio for a local subprocess, streamable HTTP for remote; remote needs authentication and rate limits
- Keep tool output bounded; paginate; make write tools idempotent and clearly labelled
- Test by calling the server with a client in-process, not through a model

**Points no card teaches yet (write these):**
- *mentioned*: Declare tools with names, descriptions and JSON-schema input; return structured content and mark errors as errors rather than throwing transport faults
- *absent*: Keep tool output bounded; paginate; make write tools idempotent and clearly labelled
- *absent*: Test by calling the server with a client in-process, not through a model

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-agents-mcp-what-and-why`

**Requires:** M1, T5 · **Evidence:** inference; Vercel docs mention MCP support (Observability MCP)

## S7 · W4 · thin · home `ai-eng:t11.multi-tenant-quota-budget-cost-attribution`

**Interviewer question:** You run sandboxes for thousands of customers' agents. What do you build for fairness, isolation and cost attribution?

**A strong answer contains (all points):**
- Admission control and per-tenant quotas; fair queueing so one tenant's burst does not starve others
- Tenant tags and lifecycle webhooks for attribution and cleanup; usage metered per sandbox, not per request
- Network isolation per sandbox plus egress policy per tenant; optional static egress IPs via a private network so customers can allowlist you
- Honest limit: shared hardware, so side channels cannot be fully excluded
- Observe: CPU and memory per sandbox, creation failures, queue time

**Points no card teaches yet (write these):**
- *mentioned*: Tenant tags and lifecycle webhooks for attribution and cleanup; usage metered per sandbox, not per request
- *mentioned*: Network isolation per sandbox plus egress policy per tenant; optional static egress IPs via a private network so customers can allowlist you
- *absent*: Honest limit: shared hardware, so side channels cannot be fully excluded
- *absent*: Observe: CPU and memory per sandbox, creation failures, queue time

**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness` `ai-eng:aie-quota-budget-exercise` `k8s:k8s-multitenancy-notes` `system-design:hi-sdx-slo-bulkhead-vs-shedding`

**Requires:** S5 · **Evidence:** sbx (2026-12-15)

## T10 · W4 · missing · home `ai-eng:t04.tool-design-agent-computer-interface`

**Interviewer question:** You have 17 specialised tools and the agent is slow and brittle. What would you try?

**A strong answer contains (all points):**
- Vercel's own data (d0 text-to-SQL agent): 17 tools replaced by one bash tool over a sandbox holding the semantic layer as files plus an ExecuteSQL tool
- Reported: 274.8s to 77.4s, success 80% (4 of 5) to 100% (5 of 5), tokens about 102k to 61k, steps about 12 to 7 (a five-query sample, small)
- Lesson stated: each tool is a decision made for the model; scaffolding that reimplements ls/grep/cat is a liability once the model is strong
- Condition: the files must be well documented; messy data layers produce faster wrong answers
- When custom tools still win: auth-gated or side-effecting operations, results too big to read, need for structured validation

**Points no card teaches yet (write these):**
- *absent*: Reported: 274.8s to 77.4s, success 80% (4 of 5) to 100% (5 of 5), tokens about 102k to 61k, steps about 12 to 7 (a five-query sample, small)
- *absent*: Lesson stated: each tool is a decision made for the model; scaffolding that reimplements ls/grep/cat is a liability once the model is strong
- *absent*: Condition: the files must be well documented; messy data layers produce faster wrong answers
- *mentioned*: When custom tools still win: auth-gated or side-effecting operations, results too big to read, need for structured validation

**Existing cards to read first (do not duplicate):** `ai-eng:aie-mcp-token-bloat` `ai-eng:aie-tool-function-calling`

**Known problems in cited cards (report, do not fix):** `ai-eng:aie-mcp-token-bloat`: Cited card is about MCP tool-definition bloat and code execution, not Vercel d0 or replacing many tools with bash; it does not support points 1-4.

**Requires:** T5 · **Evidence:** blog-d0 (read 2026-12-15); JD D3

## T4 · W4 · thin · home `ai-eng:t04.agent-loop-stop-condition-max-steps-budget`

**Interviewer question:** The model returns three tool calls in one turn. How do you run them, and when must you not run them in parallel?

**A strong answer contains (all points):**
- Independent read-only calls (three log queries) run concurrently with asyncio.gather or a TaskGroup under a semaphore; results go back matched by call id, in any order
- Calls that depend on each other cannot be in the same turn; calls with side effects on the same resource are serialised or rejected
- One failure must not cancel its siblings' results: return per-call errors (return_exceptions or catch inside each task)
- Each call needs its own timeout; a hung tool must not hold the turn

**Points no card teaches yet (write these):**
- *mentioned*: Independent read-only calls (three log queries) run concurrently with asyncio.gather or a TaskGroup under a semaphore; results go back matched by call id, in any order
- *mentioned*: Calls that depend on each other cannot be in the same turn; calls with side effects on the same resource are serialised or rejected
- *absent*: Each call needs its own timeout; a hung tool must not hold the turn

**Existing cards to read first (do not duplicate):** `low-level-design:lcp-tool-call-agent-contract-rules` `python:taskgroup-cancels-siblings-on-error-gather-does-not` `python:gather-return-exceptions-true-aggregates` `low-level-design:concurrency-asyncio-gather-taskgroup`

**Requires:** T3 · **Evidence:** inference: standard follow-up to T3

## T12 · W3 · missing · home `ai-eng:t04.human-in-the-loop-approval-escalation`

**Interviewer question:** The user says 'stop' while the agent is mid-run, or the user changes the goal. What should happen?

**A strong answer contains (all points):**
- Cancellation must be cooperative and fast: stop launching new tool calls, cancel in-flight calls where safe, never abandon a half-applied write
- Persist what was done so a follow-up ('continue', 'undo') has context
- Steering messages arriving mid-run are queued and read at the next step boundary
- Vercel's Slack surface: '@Vercel stop' interrupts; AI SDK has a steering-message stream part and a loop that can be extended by queued messages

**Points no card teaches yet (write these):**
- *mentioned*: Cancellation must be cooperative and fast: stop launching new tool calls, cancel in-flight calls where safe, never abandon a half-applied write
- *absent*: Persist what was done so a follow-up ('continue', 'undo') has context
- *absent*: Steering messages arriving mid-run are queued and read at the next step boundary

**Requires:** T3, T7 · **Evidence:** agent-slack (2026-12-15); aisdk-loop; aisdk-stream

## T9 · W3 · thin · home `ai-eng:t04.agent-planning-planning-execution-reflection-too`

**Interviewer question:** Plan first or act step by step? When is reflection worth its cost?

**A strong answer contains (all points):**
- Separate planning from execution when steps are costly or irreversible: generate a plan, validate it (tools exist, order is sane, cost is bounded), then execute
- ReAct-style interleaving is cheaper to build and adapts to surprises but drifts on long tasks
- Reflection (critique the last result) helps when a verifier exists (tests, schema); without ground truth it mostly adds tokens

**Points no card teaches yet (write these):**
- *mentioned*: ReAct-style interleaving is cheaper to build and adapts to surprises but drifts on long tasks
- *mentioned*: Reflection (critique the last result) helps when a verifier exists (tests, schema); without ground truth it mostly adds tokens

**Existing cards to read first (do not duplicate):** `ai-eng:aie-agent-planning-decouple` `bagu:bagu-loop-react-planning-1-agent-vs-workflow` `bagu:bagu-loop-react-planning-3-react-vs-plan`

**Requires:** T3 · **Evidence:** inference

