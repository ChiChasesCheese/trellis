# Review: unit `vercel-agent`, first half (cards under `stack/`)

Scope: 44 new files `vault/interviews/companies/vercel/deck/cards/stack/vcl-*.md` (nodes stack.ai-sdk 9, stack.workflow 10, stack.sandbox 10, stack.eve-skills 13, stack.reading-typescript 2). Read 2026-12-15 against the pages the cards cite (Vercel pages as `.md`, ai-sdk.dev, workflow-sdk.dev, eve.dev, agentskills.io, the Greenhouse JD).

Mechanical gate: `plain_style.py` ok, `phone_diagrams.py` ok, `trellis --domain vercel validate` 0 errors and no `not_self_contained` / `leans_on_source` warning, 21 of 21 mermaid blocks render (`_mermaid_svg`), 21 of 44 cards (48%) carry a diagram. Arithmetic re-derived with python (sandbox cost examples $1.05 / $4.09 / $0.0092, 150/8=18.75, (5000-150)/500=9.7, (25000-3)/6=4166, 25 x $0.02 = $0.50: all correct). The replay sketch runs and gives the right result. Fact check: almost every number, limit, default and quote matches its page (loop-control, stream protocol, resumable streams, sandbox pricing / concepts / firewall / credentials / security, challenge post, workflows pricing / concepts, errors-and-retries, idempotency, agents-md eval, state of skills, agentskills spec). The findings below are what did not.

## Coverage table (work-list point -> card)

| Point | Card(s) | Verdict |
|---|---|---|
| V2.1 Firecracker, kernel, images, root/sudo | vcl-sbx-overview | ok |
| V2.2 SDKs, CLI, auth | vcl-sbx-overview | ok |
| V2.3 persistence, snapshots, Drives, tags, webhooks, Secure Compute, 19 regions, multi-agent | vcl-sbx-lifecycle-persistence (persistence, snapshots, drives), vcl-sbx-overview | partial: tags, webhooks, Secure Compute, multi-agent only named (M3) |
| V2.4 firewall + credential brokering, limits, prices | vcl-sbx-firewall-credentials, vcl-sbx-limits-pricing | ok |
| V2.5 $1M challenge, side channels | vcl-sbx-security-challenge | ok but incomplete (M1) |
| V3.1 SDK vs managed service, Functions/Queues/persistence | vcl-wf-what-is | ok |
| V3.2 four primitives | vcl-wf-what-is, vcl-wf-sleep-hook-skew | ok |
| V3.3 Python beta, Postgres/local world | vcl-wf-what-is | partial: names only, no Python code (M2) |
| V3.4 limits, region + deployment pinning, billing | vcl-wf-event-limits, vcl-wf-what-is, vcl-wf-sleep-hook-skew | ok |
| V3.5 WorkflowAgent | vcl-wf-what-is, vcl-eve-runtime | ok (one line + comparison table) |
| V4 loop end, stopWhen, prepareStep, stoppedBy, done tool, runtimeContext/toolsContext | vcl-aisdk-loop-stop, vcl-aisdk-prepare-step, vcl-aisdk-context-approval-subagent, vcl-aisdk-say-loop-answer | ok (W4) |
| V5.1 eve file layout | vcl-eve-overview | ok (W3) |
| V5.2 runtime: workflow session, sandbox, OTel, defineEval | vcl-eve-runtime, vcl-eve-tracing | ok (W3) |
| V5.3 "super agent", whether Agent team uses eve | vcl-eve-vs-vercel-agent, vcl-eve-say-what-is | partial (U1) |
| V5.4 reference design for the unified agent | vcl-eve-vs-vercel-agent | ok |
| TS1 generateText / streamText / tool, zod=pydantic, async mapping, recruiter question | vcl-ts-generate-stream-tool | ok (K2) |
| TS2 route handler + useChat, secrets on server, AikiCard | vcl-ts-nextjs-chat-route | ok |
| C5 skills vs AGENTS.md eval | vcl-skills-agentsmd-eval, vcl-skills-say-agentsmd | ok, numbers all match |
| D2 replay, determinism, directives | vcl-wf-replay-determinism, vcl-wf-say-replay | ok (W2) |
| D3 retries, at-least-once, FatalError, retry-after | vcl-wf-retry-idempotency, vcl-wf-say-retries | ok (W5, K3) |
| D7 tens of thousands of events | vcl-wf-event-limits, vcl-wf-say-long-runs | ok |
| U1 streaming protocol, partial parse, cancel, reconnect | vcl-aisdk-ui-stream-protocol, vcl-aisdk-stream-cancel-resume, vcl-aisdk-say-stream-answer | ok; also covers resumable streams that the work list says the page lacks |
| S5 sandbox limits | vcl-sbx-limits-pricing, vcl-sbx-say-limits | ok |
| S6 ephemeral vs persistent, snapshots, warm pools | vcl-sbx-lifecycle-persistence, vcl-sbx-say-state | ok; warm pool honestly marked "not in the docs read" |
| S8 code instead of tools, big dataset | vcl-sbx-data-analysis, vcl-sbx-say-code-vs-tools | ok |
| T12 stop / change goal mid-run | vcl-aisdk-steering-stop, vcl-aisdk-say-steering-answer | ok |
| M2 20 MCP servers | vcl-mcp-connections, vcl-mcp-say-twenty-servers | ok |
| O1 trace an agent run | vcl-eve-tracing, vcl-trace-say-answer | ok |
| Y6 skill injection design | vcl-skills-dynamic-injection, vcl-skills-say-injection-design | taught, but premise contradicted by eve docs (W1) |
| Spoken-answer card for every weight >= 4 leaf in this half | vcl-aisdk-say-*, vcl-wf-say-*, vcl-sbx-say-*, vcl-eve-say-what-is, vcl-skills-say-*, vcl-mcp-say-twenty-servers, vcl-trace-say-answer | all present, 4-7 steps plus follow-ups |

## Findings

`card id | severity | what is wrong | what it should say (source)`

### wrong

1. W1 `vcl-skills-dynamic-injection` (also `vcl-skills-say-injection-design`, `vcl-eve-vs-vercel-agent` table row "动态 skill 注入 / 没有公开资料") | wrong | Says eve skills are build-time artifacts, "增加一个要重新部署", and that eve has no such thing, so the team "needs another infrastructure". eve docs describe runtime skills: `defineDynamic` computes skills (and tools, subagents, instructions) per caller, tenant or channel before every model call (https://eve.dev/docs/skills.md "Dynamic skills", https://eve.dev/docs/guides/dynamic-capabilities.md); and the experimental `eve/experimental/extensions/custom-skills` lets users save versioned skills at runtime: each save immutable, first clean version live, later ones drafts until published, rollback by publishing an older version, publish/delete/shared scope wait for approval, modes `always` (in the prompt), `on-demand` (listed, model loads it), `deferred` (stays out of the prompt until the model searches), stored in Vercel Blob (https://eve.dev/docs/experimental/custom-skills.md). The card must say this is the closest public reference for the JD line (still not the Agent team's implementation), and the design card should map its store / index / scope / governance steps onto it. The claim "没有公开资料" is only true for the Vercel Agent team.
2. W2 `vcl-wf-replay-determinism` | wrong | "在里面（workflow）直接 `fetch` 会在每次重放都重复发请求" is false: global `fetch` is unavailable in workflow functions and throws `Global "fetch" is unavailable in workflow functions` (https://workflow-sdk.dev/docs/errors/fetch-in-workflow.md); libraries that call it (the AI SDK `generateText`) fail the same way, so the fix is a step or `import { fetch } from "workflow"`. Also "`Date` 被固定，每次重放得到相同的值" is imprecise: `Date` is a logical clock (run creation time until the first step result / hook payload / wait completion arrives, then the time that event was recorded, advancing as later events arrive), identical on every replay; `Math.random` and `crypto.randomUUID` are seeded (https://workflow-sdk.dev/docs/api-reference/workflow-globals.md). The good example of a real replay bug is a branch that depends on mutable external state, which the card already has.
3. W3 `vcl-eve-overview`, `vcl-eve-runtime`, `vcl-eve-say-what-is`, `vcl-eve-vs-vercel-agent` (table row) | wrong (stale) | All say eve tool approval is the field `needsApproval` (taken from the June launch post). Current eve docs and the 2026-12-15 comparison guide use `approval` with helpers from `eve/tools/approval`: `never()` (default when omitted), `once()`, `always()`, `auto()` (a decision model classifies the call), `steered()`; `needsApproval` is the AI SDK / `WorkflowAgent` field (https://eve.dev/docs/human-in-the-loop.md, https://vercel.com/kb/guide/eve-vs-ai-sdk-agents-vs-workflowagent.md, https://vercel.com/docs/frameworks/agents/eve.md FAQ `approval: always()`). Keep the launch-post example only as "the launch post showed `needsApproval`"; also worth one line: approval is consent only, the approved call runs with the requester's credentials, and approval does not make a side effect exactly-once (human-in-the-loop page). The same stale name is in the work list (V5.1), so the writer copied it.
4. W4 `vcl-aisdk-prepare-step` | wrong | "这是文档两条规则的组合用法，文档没有把它单独列为模式" is false: loop-control has a section "Forced Tool Calling" that describes exactly `toolChoice: 'required'` plus a `done` tool without `execute`, reads the answer from `result.staticToolCalls`, and calls it a pattern (https://ai-sdk.dev/docs/agents/loop-control.md). Say that, and add `staticToolCalls` as the place the structured result is read.
5. W5 `vcl-wf-retry-idempotency` | wrong | The Python `classify()` returns `"ok"` for any status below 500 other than 404 and 429, so 400 / 401 / 403 / 422 come out `"ok"` (checked by running it: `[200,404,429,500,400]` gives `['ok','fatal','retry_after','retry','ok']`). Client errors that will not change on retry are the fatal class: return `"fatal"` for 4xx except 408/429, `"ok"` only for 2xx.

### missing

6. M1 `vcl-sbx-security-challenge` | missing | Leaves out the finding the challenge post itself calls its favourite and the one that carries the design lesson: the guest returned the snapshot's `{storage_url, size, checksum}` and the host trusted it, so a researcher with two accounts swapped the storage objects of two snapshots and restored each other's filesystem; limits (needs the victim's random 96-bit snapshot key, never exposed by the API, only visible inside the victim's own sandbox); fixed within a week by binding every snapshot object to its project, moving snapshot creation to a host-side service, validating storage paths. Also the triage breakdown (1 critical, 5 high, 9 medium, 42 low, 32 informative) and that the medium/low items were policy-boundary gaps such as a firewall rule behaving differently than documented (https://vercel.com/blog/findings-from-the-1-million-dollar-vercel-sandbox-challenge.md). It would also make Trail of Bits recommendation 1 ("no trust in the guest") concrete.
7. M2 `vcl-wf-what-is` / `vcl-wf-replay-determinism` | missing | V3 point 3 asks for the Python API (`@wf.workflow`, `@wf.step`); the cards only name the decorators, and the only Python on the stack.workflow node is a non-SDK replay sketch. Chi writes Python, so one real example is missing: `wf = workflow.Workflows(...)`, `@wf.step` / `@wf.workflow` async functions, `await workflow.start(fn, topic=...)`, `workflow.sleep(timedelta(days=7))`, a Pydantic model extending `workflow.BaseHook` with `.wait(token=...)` / `.resume(token)`, `requires-python >= 3.12`, `dependencies = ["vercel-workflow"]` (https://workflow-sdk.dev/docs/getting-started/python.md).
8. M3 `vcl-sbx-overview` | missing | V2 point 3 features tags, lifecycle webhooks, Secure Compute static IPs and multi-agent Linux users get one line each in a list, no mechanism. Needed for a "concretely" answer: Secure Compute = outbound public traffic leaves through static IPs and a VPC peering reaches your own AWS VPC; multi-agent = one Linux user + private home (mode 770 group-owned) per agent, groups (JS SDK only) give `/shared/<group>`, names must match `/^[a-z_][a-z0-9_-]*$/` (https://vercel.com/docs/sandbox/concepts/multi-agent.md, https://vercel.com/docs/sandbox/concepts/secure-compute.md); webhooks fire on session state change.
9. M4 `vcl-aisdk-context-approval-subagent` | missing | Approval is taught as four rule outcomes only. The mechanism an interviewer asks next is the round trip: the call returns `tool-approval-request` without running the tool, the app collects the decision and calls again with a `tool-approval-response`, a denied call returns a denied output the model can answer from, tell the model "do not retry a denied call", and approvals returned by a client can be forged unless signed (server re-validates input, an approval for a policy-denied call is not signed; `experimental_toolApprovalSecret` for `WorkflowAgent`) (https://ai-sdk.dev/docs/agents/tool-approvals.md lines on re-validation and signing; kb eve-vs-workflowagent "signed approvals").

### unverified

10. U1 `vcl-eve-vs-vercel-agent`, `vcl-eve-say-what-is` (work-list V5.3 "Vercel built its own 'super agent' with it") | unverified | "super agent" appears in no page I fetched and not in `catalog/raw/company.md`. What the launch post does say: more than a hundred agents run in production on eve, a routing agent "V" in Slack sends every task to the right agent so the fleet works "like one agent", plus d0, Lead Agent, Athena, Vertex (support, 92% of tickets), draft0 (https://vercel.com/blog/introducing-eve.md, "How we run Vercel on eve"). The cards list d0, sales lead, support, abuse, content (the last two come from a different post) and omit the 100+ and the router, which is the nearest public thing to a "unified agent". Add them with the post named, and drop "super agent" unless a source is found.
11. U2 `vcl-wf-durable-harness` (last section) | unverified | "harness 的回合无法确定性重放（模型输出随机），所以改成'意图加结果'的日志，不重放" is the writer's reasoning, not in the post (which only says completed calls are read from the log, interrupted tools marked `replay: 'safe'` rerun, others return "possibly ran" to the model). Mark it as 推理 or cut it.

### weak

12. K1 ordering / terms used before they are defined (reading in skeleton order): `WorkflowAgent` and `HarnessAgent` appear in `vcl-aisdk-loop-stop` and `vcl-aisdk-prepare-step` (the `stoppedBy` caveat) before any card says what they are; `eve`, `Chat SDK`, `Queues`-level terms appear in `vcl-wf-what-is` and `vcl-wf-sleep-hook-skew` before stack.eve-skills; `vcl-wf-durable-harness` uses "harness" and "World" without a definition (harness is defined only later, in `vcl-eve-runtime`; `vcl-wf-what-is` also says "Local World / World 适配器" with no definition: a World = storage + queue + stream behind one interface, https://vercel.com/blog/making-every-harness-durable.md); `vcl-wf-retry-idempotency` (step 3) uses "hook token" as a run idempotency key before `vcl-wf-sleep-hook-skew` (step 4) explains hooks and tokens; `vcl-aisdk-steering-stop` uses `initialMessages` unexplained. One-line glosses fix all of these.
13. K2 `vcl-ts-generate-stream-tool` | weak | (a) The mapping table covers destructuring and `?.`/`??` but not what a Python reader trips on in this code: type annotations after `:` and `<T>` generics (`StopCondition<typeof tools>`, `defineHook<{...}>`), `import { x } from`, arrow functions and `=>`, template strings, `as` / `satisfies`, `z.infer`; "reading level" needs these. (b) The JD quote is cut: it says "Deep Python experience is a great fit too **if you're excited to work in TypeScript**", so Python is not a free alternative for the coding round; the card writes "Python 经验是 'great fit'" without the condition (JD https://job-boards.greenhouse.io/vercel/jobs/6264524004).
14. K3 `vcl-wf-retry-idempotency`, `vcl-wf-say-retries` | weak | Names `FatalError` but only "retry-after 错误类"; the interview answer should say `the retry-after error class` with `retryAfter` (duration string, ms or Date) and, for run-level idempotency, `HookConflictError` with `conflictingRunId` (https://workflow-sdk.dev/docs/foundations/errors-and-retries.md, .../idempotency.md). Saga compensation is one line in both cards; the errors page's rule "only enqueue a compensation after its forward step succeeds" and that compensations are themselves steps would survive the obvious follow-up.
15. K4 source folds | weak | Pages used for claims are missing from the fold: `vcl-wf-sleep-hook-skew` (Chat SDK `requestApproval`, `approvers`, timeout: https://chat-sdk.dev/docs/approvals.md; the `Promise.race` moderation example is on https://vercel.com/docs/workflows.md); `vcl-aisdk-say-steering-answer` and `vcl-aisdk-steering-stop` (the "new goal needs a new plan" claim comes from https://vercel.com/docs/agent/chat/permissions.md, not cited); `vcl-wf-what-is` (Python page, worlds). The Vercel pages are in beta; the fold is how Chi re-checks them.
16. K5 `vcl-aisdk-prepare-step` | weak | The Python loop skeleton cannot be run (`model.call`, `needs_approval`, `run_tool` undefined, no default 20-step cap) and is introduced as an equivalent loop; fine as a whiteboard sketch if the card says "pseudocode, not runnable" and adds the step cap.
17. K6 `vcl-skills-ecosystem`, `vcl-eve-overview` | weak | Consequences of W1: the ecosystem card lists `uploadSkill` and `HarnessAgent skills` but not eve's own dynamic / custom skills; the overview card omits that `channels/` and `schedules/` are root-only (subagents cannot have them), that the built-in `agent` tool starts a copy of the root agent sharing its sandbox with an empty conversation, and that a declared subagent gets its own `sandbox/` (https://eve.dev/docs/subagents.md). These matter for "subagents" in the JD.

### style

18. S1 `vcl-sbx-overview` | style | "（另一张卡讲）" is the "see another card" pattern the task forbids; replace with a one-clause summary (egress policy plus credential injection at the host) or nothing.

## Counts

wrong 5, missing 4, unverified 2, weak 6, style 1 (18 findings; 44 cards reviewed).

## Read first (strongest)

1. `vcl-sbx-limits-pricing`: every number matches the pricing page and the cost examples re-derive exactly; the ramp and Active CPU model are explained with their reason.
2. `vcl-sbx-firewall-credentials`: mechanism end to end (host-side redirect, SNI matching, per-sandbox CA, header injection, domain fronting and CIDR/DNS holes, Postgres limit), all matched to the firewall, credentials and blog pages.
3. `vcl-wf-event-limits`: event accounting, the 25,000 / 2,000 / 240 s limits, the 6-events-per-turn calculation and QuickJS caveats all verified.
4. `vcl-aisdk-steering-stop` (with `vcl-aisdk-say-steering-answer`): follows the loop-control page line by line, labels experimental features, keeps the Vercel Slack fact separate.
5. `vcl-skills-agentsmd-eval`: all 12 table numbers match, the wording-sensitivity example and limits are stated as the post states them.

## Weakest (fix first)

1. `vcl-skills-dynamic-injection` (W1): premise contradicted by eve's own docs; the most interview-relevant source is missing.
2. `vcl-wf-replay-determinism` (W2, K5 not applicable): one concrete wrong claim about `fetch`, imprecise `Date`.
3. `vcl-eve-runtime` (with `vcl-eve-overview`, `vcl-eve-say-what-is`) (W3): stale approval API in the cards Chi would recite.
4. `vcl-wf-retry-idempotency` (W5, K3, K1): buggy snippet, exception classes unnamed, hook token used before it is taught.
5. `vcl-wf-durable-harness` (U2, K1): undefined "harness" / "World", unlabelled inference, filed under a node whose reader has not met the term.
