# Review: unit `vercel-agent`, second half (nodes `agent.*` and `role.*`)

Reviewed 47 new cards (35 under `deck/cards/agent/`, 12 under `deck/cards/role/`), 2026-12-15. Every Vercel claim was re-read against
`<url>.md` (agent, pricing, chat, slack, github, permissions, investigation, pr-review, security-review, alerts, logs, functions limits,
workflows pricing and concepts, sandbox pricing, the blogs cited, eve custom-skills and dynamic-capabilities, the Greenhouse JD) and the
interview-loop claims against `catalog/CATALOG.md` and `catalog/raw/official_jd.md`.

Gate results (run by me): `plain_style.py` ok on all 47; `phone_diagrams.py` ok on both folders; 15 mermaid blocks, 15 render (`_mermaid_svg`);
15 of 47 cards (32%) carry a diagram, over the 30% bar. `scripts/term_order.py vercel` cannot run: there is no
`research/domains/vercel/terms.yaml` (not a finding, the domain keeps none). I did not run `trellis validate` or touch git.

Counts: wrong 2, unverified 6, missing 4, weak 5, style 2.

## Coverage

| Point (unit file) | Card |
|---|---|
| V1 six features, Public Beta Pro/Enterprise, Security Review via push events, Flag cleanup never merges | vcl-agent-features-surfaces, vcl-agent-say-what-you-know |
| V1 context (project, deployment, logs, metrics, repo), read-only default, sandbox | vcl-agent-features-surfaces |
| V1 billing $0.25 per M tokens, Observability Plus, agent billing | vcl-agent-billing, vcl-inv-trigger-eligibility |
| V1 JD says unify across dashboard, CLI, Slack; support agent, codegen in scope | vcl-agent-features-surfaces, vcl-jd-about-role |
| V1 not public: models, loop tools, eval, skills path, support internals | vcl-agent-features-surfaces, vcl-agent-say-what-you-know |
| U4 thread is the unit of context and team; many-person messages are context | vcl-agent-slack, vcl-agent-say-slack |
| U4 identity via Sign in with Vercel; approvals by requester or team member; plans expire | vcl-agent-slack, vcl-agent-say-slack |
| T12 `@Vercel stop` | vcl-agent-slack (steering part is in `stack/vcl-aisdk-steering-stop`) |
| G4 PR needs no plan approval (examine the choice) | vcl-agent-github-pr-writes, vcl-access-say-approval-design (reason is unsourced, see findings) |
| G5 do not repeat secrets; 32+ char build-log redaction | vcl-access-secrets-data, vcl-access-say-secrets |
| K5 never merge or archive; open PR only when asked or accepted | vcl-agent-github-pr-writes, vcl-cr-say-open-pr |
| O2 token rate $0.25 | vcl-agent-billing, vcl-agent-say-cost |
| K2 diff plus surrounding code; "deep production context" | vcl-cr-mechanism, vcl-cr-say-context |
| K3 skip bots and drafts; link to fixes not push; forks | vcl-cr-mechanism, vcl-cr-say-github-bot (fork reasoning is wrong) |
| K4 focused tests and type checks in the sandbox | vcl-cr-validate-fix, vcl-cr-say-validate |
| G2 guidelines as context, not instructions; content never grants tools | vcl-cr-context-guidelines, vcl-cr-say-injection |
| C6 AGENTS.md, CLAUDE.md, CONTRIBUTING.md read as context | vcl-cr-context-guidelines, vcl-cr-say-ctxfile |
| T1 low cognitive load, high repetition, human on the decision | vcl-lessons-sweet-spot, vcl-lessons-say-workflow-vs-agent |
| T10 d0, 17 tools to one bash plus ExecuteSQL | vcl-lessons-d0, vcl-lessons-say-fewer-tools (17 confirmed by counting the tool list in the post) |
| E1, E8 pyramid; Harbor on Sandbox, AI Gateway, Blob | vcl-lessons-evals-pyramid, vcl-lessons-evals-scale, vcl-lessons-say-evals, vcl-lessons-say-trials |
| C5, Y6 53/53/79/100 and 56% | not in this half; taught in `stack/vcl-skills-agentsmd-eval`, `vcl-skills-say-agentsmd`; 56% reused in role cards |
| Y10 typed tools, thin CLI, docs search as retrieval | vcl-jd-say-platform-tools, vcl-jd-duty-platform-skills |
| Node checklist `agent.access` (read-only, plan approval, short tokens, per-call check, admitted gaps) | vcl-access-plan-permission, vcl-access-token-enforcement, vcl-access-admitted-gaps |
| Node checklist `agent.investigations` (medium and high only, logs and metrics, related change, streamed, cost grows with reads) | vcl-inv-trigger-eligibility, vcl-inv-inputs-cost-limits, vcl-inv-example-gaps |
| `agent.lessons` (d0, low-cognitive-load, support resolution rate, evals layering) | vcl-lessons-* (support rate: sweet-spot) |
| `role.jd` five duties, requirements, bonus | vcl-jd-about-role, -duty-investigate, -duty-durable, -duty-platform-skills, -duty-ux, -duty-dynamic-skills, -requirements, -say-platform-tools |
| `role.loop` known vs unknown | vcl-loop-known-unknown, vcl-loop-likely-families |
| `role.questions` skill injection, eval gate, team split, code language | vcl-ask-technical (1, 2, 5), vcl-ask-team-process |

No "write these" point is entirely missing. The gaps are below.

## Findings

card id | severity | what is wrong | what it should say, with source

vcl-agent-features-surfaces | wrong | Timeline says "2025-10-31: Investigations enters public beta together with anomaly alerts". The 2025-10-23 launch post says Vercel Agent "is available in Public Beta with two core skills: Code Review and Investigations", and the 10-31 post only says Investigations "launched in Public Beta" at Ship AI. | 10-23: Code Review and Investigations both in public beta (blog/introducing-vercel-agent). 10-31: the Investigations post describing anomaly alerts and the analysis inputs (blog/vercel-agent-can-now-run-ai-investigations).
vcl-cr-say-github-bot | wrong | "fork 的 PR: webhook 的令牌权限小，不能读密钥" describes GitHub Actions `pull_request` token behaviour, not a GitHub App webhook handler (an App installation token is not reduced for forks). I did not fetch the GitHub docs; the Actions restriction is the well-known rule, so the card mixes two mechanisms. | The risk for a bot is that the fork head is attacker code and text: analyse it in a keyless, egress-limited sandbox, never check out and execute it where the App's installation token or secrets live. Drop the "token is small" claim.
vcl-agent-features-surfaces | unverified | "2026-07-21 ... dashboard home, Slack, GitHub, CLI". The 2026-07-21 post (blog/vercel-agent) says "Dashboard, GitHub, and the CLI"; Slack is not mentioned there. | Say "dashboard, GitHub, CLI" for 07-21; say the Slack launch date is not in anything read (the Slack docs page is undated).
vcl-agent-github-pr-writes, vcl-agent-say-what-you-know, vcl-access-say-approval-design, vcl-cr-say-open-pr | unverified | Four cards give "PR 可审查、可撤回，合并仍要人" as Vercel's reason for no plan approval, and say-what-you-know adds merging "still needs a person". docs/agent/chat/permissions, /github, /slack and the blogs state the rule (PR writes need no plan approval; only on request or accepted offer) and never the reason; "never merges" is documented only for Flag cleanup (docs/agent). The unit file itself marks it "design choice to examine". | Label it "my reading of why", not Vercel's statement, in all four; limit "never merges" to Flag cleanup, and say the Chat PR docs list no merge operation.
vcl-inv-example-gaps | unverified | "不可变的部署让回到上一个成为指针切换，不需要重新构建" and "回滚后改过的环境变量不会带过去，外部数据库可能已变化" appear in no page cited; the blog only says "every deploy is preserved and a bad one is a rollback away". | Keep the cited sentence; mark the pointer-switch and env-var points as general reasoning or cite the Vercel instant-rollback docs.
vcl-jd-duty-investigate | unverified | The security-anomaly row lists "防火墙异常告警；用量异常" under "Vercel 已公开的对应能力". Investigations docs say Medium and High anomaly alerts are investigated; they do not say firewall anomaly alerts (docs/alerts lists them) are eligible, and Security Review is a push-time vulnerability scan, not an anomaly responder. The "构建日志里最后一个 Error 往往不是原因" tip is also unsourced. | Say the public capability for "security anomalies" is Security Review (vulnerabilities) plus alert types that exist; whether Investigations runs on firewall anomalies is not stated. Mark the build-log tip as practice, not Vercel.
vcl-cr-say-validate | unverified | "一次 5 分钟、2 vCPU、4 GB 的沙箱验证约 $0.009" is right only with the sandbox pricing page's 10% CPU-utilisation assumption (2 x 5/60 x 10% x $0.128 + 4 x 5/60 x $0.0212 = $0.0092). Fully active CPU gives $0.028 (0.0213 + 0.0071). The assumption is not on the card. | State "assuming 10% CPU utilisation, as the Sandbox pricing page's examples do", and show the arithmetic.
vcl-jd-duty-durable | unverified | "agent 循环每轮约 6 个事件，所以上限大约是 4,000 轮" is stated as fact; it is Chi's own estimate (model step + tool step, 3 events each, 25,000/6) from `stack/vcl-wf-event-limits`, not a Vercel figure. Limits 25,000 events, 240 s replay, 50 MB payload, 504 at the duration limit are confirmed (workflows/pricing, functions/limitations). | Add "(按每步 3 个事件估算)" or give the arithmetic.
vcl-agent-features-surfaces, vcl-lessons-sweet-spot | weak | Vertex figures: sweet-spot gives 87% of first questions (Feb) and 91% of tickets (Ship recap, Oct 15) but not the later 92% in the eve post; the surfaces card does not mention the support agent number at all. | Add 92% (eve launch post) with its date and say all three are Vercel's own, differing in unit and date.
(role.questions, whole node) | missing | No spoken-answer card for "design an incident-investigation agent", the first and heaviest JD duty (catalog A8 "no report, inference"; weight high for this role). The investigations node has three fact cards; the chain "signal, hypothesis, verify, reproduce, propose, approve" lives only inside vcl-jd-duty-investigate as one paragraph and a six-box diagram. | One `agent.investigations` card in the "say" format: hypothesis loop and stop conditions, evidence budget (metrics first, then bounded logs), an explicit "cannot determine" state, what is auto versus approved, how to evaluate (replayed incidents, acceptance rate of suggested fixes), with 3 follow-ups.
vcl-loop-likely-families | missing | The question is "how to order preparation", but the answer is an unranked list and omits V3 (values, project deep dive, hiring-manager and executive chats), the family with the best evidence (3 refs, conf. medium) and V2 (build a small app, which fits "ship polished experiences"). It lists "incident investigation" and "PR review bot" as 最可能的设计题 although the catalog has 0 reports for A8 and A9, while A3/A4/A5 (3 to 4 first-hand refs each) are named only as sub-bullets. | Order by catalog evidence: V1 and A1 to A5 first (medium to medium-high), V3, then A6, A10, A14, and last A8, A9 (inference, no report). Put a "known / reported / inferred" tag per family. Add V3 with what to prepare (a concrete system, a rejected decision, a production failure) and V2.
vcl-ask-team-process | missing | For the night before a recruiter call it lacks the questions only a recruiter can answer: what level the role is hired at (the JD says "Staff level IC and above"; vcl-jd-requirements defers this to "招聘沟通" but no question card lists it), the loop timeline and who the hiring manager is, which product line the team owns today (Chat, Code Review, Investigations, support agent, codegen), whether the 3 in-office days in NYC are firm. It also gives 10 questions with no priority. | Add those four to the recruiter list, and mark the 3 to ask on a 30-minute call, with the rest for the hiring manager and engineers.
vcl-ask-technical | missing | Eight questions, none on prompt injection through logs (Vercel admits it, vcl-access-admitted-gaps), none on model choice and fallback, none on how success of Investigations is measured by users. No audience split: Q3 and Q4 critique a public security design and read as adversarial to a recruiter. | Add "agent reads build logs with attacker text: what sits between read and tool use besides the plan?"; label questions by audience (recruiter, hiring manager, staff engineer) and give a one-line framing that starts from what you read ("I read X; how did you decide Y?").
vcl-jd-requirements | weak | The JD leads with "strong TypeScript skills" and Python is "also a fit if you're excited to work in TypeScript". The card advises holding at "read AI SDK TS, explain on a whiteboard" and asking whether Python is allowed in coding. For a Staff-level hire in a TS codebase that under-prepares: the interview may require writing TS. There is no plan for closing the gap (what TS to be able to write: async/await, zod schemas, a route handler, a small stateful utility). | Say plainly: prepare to write TS for the rate-limiter and agent-loop families; the `vercel:stack.reading-typescript` cards and the practice set are where to rehearse; ask about language as a question, not as a plan to avoid TS.
vcl-jd-about-role | weak | Does not tell Chi what to prepare for "unifying into a single agent". It correctly marks it unknown, but offers no design posture to bring (one loop plus skills versus routing to specialists; Vercel says it will "delegate to specialists on demand", blog/vercel-agent). That sentence is used only in the questions card. | One line here pointing to the two shapes and Vercel's own hint.
vcl-agent-say-slack | weak | The spoken answer states "in Slack's short ack window, verify the signature, dedupe by event id" without the mechanics a staff engineer expects: Slack's 3-second acknowledgement, retry on missed ack, the timestamp window on signature checking. All general (not in Vercel's page), so also unsourced. | Add the three numbers from Slack's API docs with the source fold, or drop the pretence of detail.
vcl-cr-say-ctxfile | style | Source fold lists only docs/agent/pr-review, but the follow-up quotes "约 8 KB 压缩索引效果最好" from blog/agents-md-outperforms-skills-in-our-agent-evals. | Add that URL to the fold.
vcl-agent-github-pr-writes | style | "从不合并，也不归档" is under 写 (Chat PRs) but the source is Flag cleanup only. | Move to a Flag-cleanup line (see the unverified finding above).
vcl-lessons-evals-pyramid | weak | The 5-trial coffee table, $2.35 and 92% are the post's illustrative example (the post says "numbers are illustrative" for the later run); card presents them as "他们的例子", fine, but does not say the trial numbers are made up for teaching. | One clause: "示例数据，不是 Vercel 产品的测量".

## Judgement as the night-before candidate

role.jd: strong. Each duty line is quoted, split into components, with a number or a doc to prepare, and the unknowns are labelled (investigate, durable, dynamic-skills are the best). It explains what to prepare for four of five duties; the weak spots are the TypeScript advice and the missing investigation spoken answer above. role.loop keeps known and unknown apart honestly (the snippets-only caveat on Glassdoor is correct against the catalog), but the likely-families card does not rank by evidence. role.questions: ask-technical items 1, 2, 5, 6, 8 would land with a staff engineer because each opens with a fact Chi has read (custom-skills modes, 56% activation, pass^k, the 25,000-event cap) and asks the part the docs do not cover; items 3 and 4 are good but need framing. Verified: eve custom-skills has immutable versions, `always` / `on-demand` / `deferred` modes, personal and channel scopes, approval on publish, rollback and shared scope; `defineDynamic` runs before every model call (so the cache question in item 1 is a real one).

Confirmed correct (spot list): pricing and Chat allowance (50 messages, 00:00 UTC, plan approval always billed, proposal counts as a message); Slack rules (one team per thread, signout/logout, stop, Slack Connect not served, edits do not trigger); permissions table incl. read-write:* / use:* / manage:* plan approval; all GitHub error codes; Code Review triggers, Dependabot and Renovate skip, roles table; Security Review bases, push events, Deep Scan; anomaly thresholds (5 min, 15 min, 4 SD, 24 h / 3 d waits); log retention table and 256 lines / 256 KB / 1 MB; function durations 300 / 800 / 1800 s and 504; d0 table (274.8 / 77.4 s, 102k / 61k, 724 s / 100 steps / 145,463 vs 141 s / 19 steps / 67,483) and 17 tools; evals metrics (pass@5 99%, pass^5 8%, 92% of weeks, $0.78); Harbor, 40 readers, Drives, Blob, 10 concurrent (Hobby), 10,000 (Pro); five-tier security architecture; JD text, pay range, adjacent roles and their update dates; interview reports in the loop cards.

## Read first (strongest)

1. vcl-access-token-enforcement (per-call check, resume check, stop/approve race, one scope registry; every line traces to the blog)
2. vcl-access-plan-permission
3. vcl-cr-security-review
4. vcl-lessons-d0 (numbers verified, limits stated)
5. vcl-jd-duty-dynamic-skills (accurate eve parts, clear separation of known parts and open design questions)

## Weakest (fix first)

1. vcl-cr-say-github-bot (fork-token claim wrong)
2. vcl-loop-likely-families (no ranking, drops V3, lists zero-report families as most likely)
3. vcl-agent-features-surfaces (timeline and Slack launch not as sourced)
4. vcl-inv-example-gaps (unsourced rollback mechanics)
5. vcl-ask-team-process (no recruiter-call essentials, no prioritisation)
