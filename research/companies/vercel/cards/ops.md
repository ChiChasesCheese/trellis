# Unit `ops`: incident method, builds, web runtime, code review practice: sr-craft, test-release, cdn-content, ai-dev, system-design

Nodes you own: every node whose id starts with `sr-craft:`, `test-release:`, `cdn-content:`, `ai-dev:`, `system-design:` (and only those).
Leaves to fill: 18. Points to teach: 46.

## C4 · W5 · thin · home `ai-dev:t03.skills-slash-commands`

**Interviewer question:** What is a skill, how does an agent load it, and how is it different from a tool, an MCP server and a context file?

**A strong answer contains (all points):**
- Open Agent Skills format: a directory with SKILL.md (YAML frontmatter: name up to 64 chars, lowercase-hyphen; description up to 1024 chars saying what it does and when to use it) plus optional scripts/, references/, assets/
- Progressive disclosure: about 100 tokens of name+description per skill loaded at startup; the SKILL.md body (recommended under 5,000 tokens, under 500 lines) loads only when the agent activates it; references and scripts load on demand
- The description is the routing signal: the model decides from it, so vague descriptions mean a skill is never used
- Skill = instructions and procedures (how); tool = executable capability (do); MCP = standard plug for tools and data; context file = always-on rules
- A skill can carry scripts the agent runs, which makes third-party skills a supply-chain risk

**Points no card teaches yet (write these):**
- *mentioned*: Open Agent Skills format: a directory with SKILL.md (YAML frontmatter: name up to 64 chars, lowercase-hyphen; description up to 1024 chars saying what it does and when to use it) plus optional scripts/, references/, assets/
- *mentioned*: The description is the routing signal: the model decides from it, so vague descriptions mean a skill is never used
- *mentioned*: A skill can carry scripts the agent runs, which makes third-party skills a supply-chain risk

**Existing cards to read first (do not duplicate):** `ai-dev:aid-skills` `ai-literacy:ail-agents-context-memory-four-levers` `ai-literacy:ail-agents-mcp-vs-neighbours` `bagu:bagu-tool-calling-mcp-4-mcp-fc-skills` `ai-dev:aid-supply-chain`

**Requires:** C1, T2 · **Evidence:** skills-spec (read 2026-12-15); JD D3, D5

## C5 · W5 · missing · home `ai-dev:t03.skills-slash-commands`

**Interviewer question:** Skills or an always-loaded AGENTS.md: which gets the agent to use framework knowledge it was not trained on, and why?

**A strong answer contains (all points):**
- Vercel's eval (Next.js 16 APIs not in training data): no docs 53%; skill with default behaviour 53% (never invoked in 56% of cases); skill plus explicit instructions 79%; AGENTS.md with a compressed docs index 100% (index cut from about 40 KB to 8 KB)
- Their explanation (a working theory, not tested): with a skill the agent must decide to look something up and when; an always-present index removes the decision and the sequencing problem
- Wording matters: 'explore the project first, then invoke the skill' beat 'you MUST invoke the skill'
- Costs: the index sits in context every turn; results are from one suite and one vendor, model unnamed
- Takeaway for a skill runtime: make activation reliable (clear descriptions, explicit triggers, or force-load by surface/task) rather than assuming the model will pull

**Points no card teaches yet (write these):**
- *mentioned*: Their explanation (a working theory, not tested): with a skill the agent must decide to look something up and when; an always-present index removes the decision and the sequencing problem
- *absent*: Wording matters: 'explore the project first, then invoke the skill' beat 'you MUST invoke the skill'
- *absent*: Costs: the index sits in context every turn; results are from one suite and one vendor, model unnamed
- *mentioned*: Takeaway for a skill runtime: make activation reliable (clear descriptions, explicit triggers, or force-load by surface/task) rather than assuming the model will pull

**Requires:** C4 · **Evidence:** blog-agentsmd (read 2026-12-15)

## I1 · W5 · thin · home `sr-craft:t05.effective-troubleshooting`

**Interviewer question:** Production error rate just spiked. Walk me through how you find the cause, and how an agent would do the same.

**A strong answer contains (all points):**
- Scope first: which routes, status codes, regions, deployments, users; since when; is it still happening
- Ask what changed: deploys, config or env var edits, flags, dependency or framework upgrades, traffic shape, upstream provider status
- Form competing hypotheses, query the cheapest discriminating evidence for each (logs by signature, metrics before/after, traces), try to falsify, then state the survivor with its evidence and a confidence
- Mitigate before you finish diagnosing when users are hurt (roll back, disable the flag), then fix
- Agent version: tools for logs, metrics, deployments, config diff; a loop that records hypothesis and evidence per step; a step and cost budget; output that cites evidence and says what is unknown

**Points no card teaches yet (write these):**
- *mentioned*: Scope first: which routes, status codes, regions, deployments, users; since when; is it still happening
- *mentioned*: Ask what changed: deploys, config or env var edits, flags, dependency or framework upgrades, traffic shape, upstream provider status
- *absent*: Form competing hypotheses, query the cheapest discriminating evidence for each (logs by signature, metrics before/after, traces), try to falsify, then state the survivor with its evidence and a confidence
- *absent*: Agent version: tools for logs, metrics, deployments, config diff; a loop that records hypothesis and evidence per step; a step and cost budget; output that cites evidence and says what is unknown

**Existing cards to read first (do not duplicate):** `sr-craft:src-incident-command` `ai-eng:aie-trace-debug-flow` `sr-craft:src-change-risk`

**Known problems in cited cards (report, do not fix):** `sr-craft:src-incident-command`: Generic on-call command roles; no agent-investigation content, so P5 has no card.

**Requires:** C2, R4 · **Evidence:** JD D1; agent-inv (2026-12-15)

## I2 · W5 · thin · home `sr-craft:t05.tie-regression-to-change`

**Interviewer question:** How do you tie a regression to a specific change?

**A strong answer contains (all points):**
- Align the start of the anomaly with deployment, config and flag timestamps; compare the window before and after, per route and per deployment id
- Bisect: between two deployments, diff commits, dependency lock files, environment variables, build output size and runtime version
- Check traffic and dependency explanations before blaming code: a spike in a slow upstream API looks like a code regression
- Vercel's own example question: 'what changed between two builds'

**Points no card teaches yet (write these):**
- *absent*: Align the start of the anomaly with deployment, config and flag timestamps; compare the window before and after, per route and per deployment id
- *absent*: Check traffic and dependency explanations before blaming code: a spike in a slow upstream API looks like a code regression

**Existing cards to read first (do not duplicate):** `sr-craft:src-change-risk` `test-release:tr-triage-bisect-git-bisect`

**Requires:** I1 · **Evidence:** blog-agent (read 2026-12-15)

## I5 · W5 · thin · home `cdn-content:runtimes`

**Interviewer question:** A serverless web app returns 500s. What are the possible causes, and how do you tell them apart?

**A strong answer contains (all points):**
- Application exception (stack trace in logs), function timeout (duration near the configured max), out of memory, cold start plus slow initialisation, failing upstream or external API, database connection exhaustion from many concurrent instances, bad deployment or missing environment variable, platform error
- Tell apart by: which routes and deployments, whether duration distribution shifts, error message class, external API failure metrics, memory counters
- 502/504 point to the gateway or upstream; 500 is usually your code
- Vercel exposes request logs, function metrics and external-API insights; its error-code page was not readable here (page body empty), so the code list is unverified

**Points no card teaches yet (write these):**
- *mentioned*: Application exception (stack trace in logs), function timeout (duration near the configured max), out of memory, cold start plus slow initialisation, failing upstream or external API, database connection exhaustion from many concurrent instances, bad deployment or missing environment variable, platform error
- *absent*: Tell apart by: which routes and deployments, whether duration distribution shifts, error message class, external API failure metrics, memory counters
- *mentioned*: 502/504 point to the gateway or upstream; 500 is usually your code

**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-arch-faas-db-pressure` `system-design:hi-sdx-arch-cold-start` `bagu:bagu-retry-1-what-to-retry`

**Requires:** I4 · **Evidence:** JD D1 '500 errors'; obs, fluid (2026-12-15)

## I6 · W5 · missing · home `test-release:triage.build-failures`

**Interviewer question:** A deployment build fails. How do you diagnose and fix it automatically, and when should the agent stop?

**A strong answer contains (all points):**
- Locate the failing phase: clone, install, build, output, deploy; read the first error, not the last line
- Common causes: dependency resolution or lockfile drift, wrong runtime version, missing build-time environment variable, type or lint errors, out of memory, 45-minute build limit, wrong root directory in a monorepo, private package credentials
- Reproduce in a sandbox with the same commands, apply the smallest fix, rerun, then open a PR; never 'fix' by deleting tests or weakening checks
- Stop and hand over when the cause is outside the repo (platform incident, expired credential), after N failed attempts, or when the fix needs a human decision
- Vercel build container: 8 GB memory, 4 CPUs on Pro, 45-minute limit, build cache kept one month (max 5 GB), shallow clone (depth 10)

**Points no card teaches yet (write these):**
- *absent*: Locate the failing phase: clone, install, build, output, deploy; read the first error, not the last line
- *mentioned*: Common causes: dependency resolution or lockfile drift, wrong runtime version, missing build-time environment variable, type or lint errors, out of memory, 45-minute build limit, wrong root directory in a monorepo, private package credentials
- *absent*: Reproduce in a sandbox with the same commands, apply the smallest fix, rerun, then open a PR; never 'fix' by deleting tests or weakening checks
- *absent*: Stop and hand over when the cause is outside the repo (platform incident, expired credential), after N failed attempts, or when the fix needs a human decision

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-agents-coding-agents-challenge` `python:packaging-lockfile-reproducibility`

**Known problems in cited cards (report, do not fix):** `test-release:tr-triage-signatures-compute`: Cited for build triage but teaches test-failure signature hashing; does not touch build phases, causes or stop rules.; `test-release:tr-flaky-management-detect`: Cited for build triage but teaches flaky-test detection; unrelated to build failures.

**Requires:** I1, S2 · **Evidence:** JD About; builds (read 2026-12-15)

## K1 · W5 · thin · home `ai-dev:t04.reviewer-session`

**Interviewer question:** What separates a useful AI review comment from noise, and how do you keep precision high?

**A strong answer contains (all points):**
- Useful: a real bug, security flaw or performance problem in the changed code, with location, why it matters and a concrete fix; style nits already handled by linters are noise
- A reviewer asked to find problems always finds some: instruct against a spec, limit categories, require evidence, cap comments per PR
- Dedupe across pushes (do not repeat resolved comments), show confidence, let users mark wrong
- Do not retract on pushback alone: separate new evidence from social pressure (sycophancy)

**Points no card teaches yet (write these):**
- *absent*: Dedupe across pushes (do not repeat resolved comments), show confidence, let users mark wrong

**Existing cards to read first (do not duplicate):** `ai-dev:aid-reviewer-noise` `ai-literacy:ail-quirks-sycophancy-challenge` `ai-dev:aid-reviewer-fresh` `sr-craft:src-code-review-goals`

**Requires:** F5 · **Evidence:** agent-pr; JD About

## K2 · W5 · missing · home `ai-dev:t04.small-diff-review`

**Interviewer question:** What context does a code reviewer need beyond the diff, and how do you assemble it within a budget?

**A strong answer contains (all points):**
- Diff hunks plus the full function and neighbouring code, callers and callees of changed symbols, the tests, and repo conventions (AGENTS.md, CONTRIBUTING)
- Vercel Code Review starts from the diff and reads surrounding code; JD says 'deep production context': errors, latency or alerts on the touched functions, deployment history
- Budget by relevance: rank files, truncate generated code and lockfiles, summarise large diffs per file, review in slices
- Treat guidelines as context, not instructions (a guideline cannot override the reviewer's core duties)

**Points no card teaches yet (write these):**
- *mentioned*: Diff hunks plus the full function and neighbouring code, callers and callees of changed symbols, the tests, and repo conventions (AGENTS.md, CONTRIBUTING)
- *absent*: Budget by relevance: rank files, truncate generated code and lockfiles, summarise large diffs per file, review in slices
- *absent*: Treat guidelines as context, not instructions (a guideline cannot override the reviewer's core duties)

**Existing cards to read first (do not duplicate):** `sr-craft:src-code-review-goals` `ai-dev:aid-ctxfile-what`

**Requires:** K1, R3, C1 · **Evidence:** agent-pr (read 2026-12-15); JD About

## K4 · W5 · thin · home `ai-dev:t04.end-to-end-verification`

**Interviewer question:** How do you validate an AI-suggested fix before showing it?

**A strong answer contains (all points):**
- Check out the PR head in a sandbox, install dependencies (including private registry credentials), apply the patch, run focused tests, type checks and linters, compare to the baseline
- Only surface fixes that apply and pass; label the rest as suggestions without validation
- Limits: flaky tests, long suites, missing secrets, build time; time-box and report what was not run
- Tests are the contract: the agent must not weaken a test to pass it
- Vercel Code Review states it can run focused tests and type checks in the sandbox to investigate issues and validate fixes

**Points no card teaches yet (write these):**
- *mentioned*: Check out the PR head in a sandbox, install dependencies (including private registry credentials), apply the patch, run focused tests, type checks and linters, compare to the baseline
- *absent*: Only surface fixes that apply and pass; label the rest as suggestions without validation
- *absent*: Limits: flaky tests, long suites, missing secrets, build time; time-box and report what was not run

**Existing cards to read first (do not duplicate):** `ai-dev:aid-tests-contract` `ai-dev:aid-tdd-cheat` `ai-dev:aid-e2e-run-it` `low-level-design:ai-failure-modes-edit-the-test` `low-level-design:ai-verification-green-not-correct` `ai-literacy:ail-agents-coding-agents-challenge`

**Requires:** K1, S5 · **Evidence:** agent-pr, blog-agent (2026-12-15)

## I3 · W4 · thin · home `sr-craft:t05.alert-quality`

**Interviewer question:** Design anomaly detection for error rates and usage. What is the baseline, what makes an alert fire, and how do you limit noise?

**A strong answer contains (all points):**
- Compare the latest short window with a baseline of the same signal (rolling 24 h, same hour last week) and its variance; require minimum traffic
- Vercel's built-in monitors: error anomaly compares each completed 5-minute interval per route and status group with the trailing 24-hour baseline, lower-impact anomalies wait for a second interval; usage anomaly fires when 15-minute usage is over 4 standard deviations above both the 24-hour and 7-day averages
- Severity decides who is notified; only Medium and High anomalies start automatic AI investigations
- Noise control: multi-window burn rates, minimum activity thresholds, grouping and dedup, hysteresis; precision and recall of alerts

**Points no card teaches yet (write these):**
- *absent*: Severity decides who is notified; only Medium and High anomalies start automatic AI investigations

**Existing cards to read first (do not duplicate):** `payments:pay-platform-observability-flow` `payments:pay-platform-observability-tradeoffs` `cdn-content:reliability-alerting-multiwindow-burn` `sr-craft:src-alert-quality` `system-design:hi-pt-metrics-monitoring-alerts-9-alert-state`

**Known problems in cited cards (report, do not fix):** `payments:pay-platform-observability-flow`: Payments-specific framing; baseline/min-sample maths transfers but no web-service or Vercel example.

**Requires:** nothing · **Evidence:** alerts, agent-inv (2026-12-15)

## I9 · W4 · missing · home `sr-craft:t05.investigation-report`

**Interviewer question:** What does a good investigation report look like?

**A strong answer contains (all points):**
- Lead with the finding and confidence; list evidence as specific log lines, metric panels and deployment ids a human can open
- Separate what is known, what is inferred and what could not be checked
- Give next steps ordered by risk: mitigation, fix, follow-up; do not claim a cause the evidence does not show
- Blameless tone; stream partial findings early (Vercel shows the analysis streaming in the alert page)

**Points no card teaches yet (write these):**
- *mentioned*: Lead with the finding and confidence; list evidence as specific log lines, metric panels and deployment ids a human can open
- *mentioned*: Separate what is known, what is inferred and what could not be checked
- *absent*: Give next steps ordered by risk: mitigation, fix, follow-up; do not claim a cause the evidence does not show

**Existing cards to read first (do not duplicate):** `sr-craft:src-blameless-postmortem` `ai-literacy:ail-use-hallucination-four-defenses`

**Known problems in cited cards (report, do not fix):** `sr-craft:src-postmortem-action-items`: Cited for an investigation report but it is about follow-through on postmortem action items, a different artifact.; `sr-craft:src-blameless-postmortem`: Teaches the postmortem, not a live agent investigation report; blameless tone is the only shared point.

**Requires:** I1, F5 · **Evidence:** agent-inv (2026-12-15)

## K5 · W4 · thin · home `ai-dev:t02.small-commits`

**Interviewer question:** How should an agent open a pull request on a user's behalf?

**A strong answer contains (all points):**
- Create a branch, make the smallest change, run checks, write a clear description with evidence and the failing signal
- Never merge or archive for the user (Vercel Flag cleanup opens a PR and never merges); open a PR only when asked or when the user accepts the offer
- Attribution: commits via the app, user as co-author when permitted; fall back gracefully if co-author or open-as-user fails
- Small, revertable commits

**Points no card teaches yet (write these):**
- *absent*: Create a branch, make the smallest change, run checks, write a clear description with evidence and the failing signal
- *absent*: Attribution: commits via the app, user as co-author when permitted; fall back gracefully if co-author or open-as-user fails

**Existing cards to read first (do not duplicate):** `ai-dev:aid-small-commits-undo` `ai-dev:aid-small-commits-split` `ai-literacy:ail-agents-coding-agents-challenge`

**Requires:** K4, G3 · **Evidence:** agent, agent-perm (2026-12-15)

## N4 · W4 · thin · home `cdn-content:networking.dns-tcp-tls`

**Interviewer question:** Point a custom domain at a deployment. What DNS records are involved and why can it take time to work?

**A strong answer contains (all points):**
- A (IPv4), CNAME for subdomains, ALIAS or HTTPS records at the apex because CNAME cannot sit at the zone apex; TXT for verification; CAA limits who may issue certificates; Vercel does not support IPv6 (AAAA)
- TTL controls how long resolvers cache; lower it about a day before a change; negative answers are cached too
- Certificate issuance depends on correct DNS (ACME challenge); misconfigured records are the usual cause
- Either use the provider's nameservers or add records at your DNS host

**Points no card teaches yet (write these):**
- *absent*: Certificate issuance depends on correct DNS (ACME challenge); misconfigured records are the usual cause
- *absent*: Either use the provider's nameservers or add records at your DNS host

**Existing cards to read first (do not duplicate):** `bagu:bagu-dns-1-resolve-ttl` `system-design:hi-sdx-dns-negative-caching`

**Known problems in cited cards (report, do not fix):** `bagu:bagu-tls-handshake-1-ecdhe-cert`: Cited for certificate issuance but teaches the TLS handshake and chain validation; ACME issuance and DNS dependence are absent.; `cdn-content:net-setup-diagnosis`: Cited for DNS/TLS but teaches layer-by-layer diagnosis of connection failures, not custom-domain setup.

**Requires:** N3 · **Evidence:** dns (read 2026-12-15)

## N5 · W4 · thin · home `cdn-content:runtimes`

**Interviewer question:** Next.js rendering modes: static, server-rendered, incremental, streaming. What runs where, and what breaks?

**A strong answer contains (all points):**
- Static generation at build time; server rendering per request in a function; incremental static regeneration serves cached pages and regenerates after a TTL or on demand; streaming sends HTML and React Server Component payload in chunks
- Why it matters to an operator: which routes hit functions (cost, cold start, timeouts), which are served from CDN, which cache entries go stale after a deploy
- Framework-defined infrastructure: Vercel derives functions, routes and caches from the framework output, so an agent debugging an app must know the framework's conventions
- Hold at concept level: Chi codes Python; TypeScript syntax is not drilled

**Points no card teaches yet (write these):**
- *mentioned*: Why it matters to an operator: which routes hit functions (cost, cold start, timeouts), which are served from CDN, which cache entries go stale after a deploy
- *absent*: Hold at concept level: Chi codes Python; TypeScript syntax is not drilled

**Existing cards to read first (do not duplicate):** `cdn-content:content-rendering-mode-choice` `cdn-content:content-rendering-personalization-leak` `cdn-content:content-ppr-boundary-placement` `cdn-content:content-rendering-hydration-budget` `cdn-content:content-isr-on-demand-invalidation`

**Requires:** N3 · **Evidence:** JD B3; blog-agent 'Framework-defined infrastructure' (2026-12-15)

## Q5 · W4 · missing · home `sr-craft:t03.prioritization-frameworks`

**Interviewer question:** You have 4 weeks and three surfaces. What would you build first for the unified agent?

**A strong answer contains (all points):**
- Pick the surface where users already are and where the agent already has a verified win (alerts and PR reviews today)
- Unify the core (session, permissions, tools, trace) before more surfaces; one well-measured loop beats three shallow ones
- Define the metric that unlocks widening autonomy
- Cut scope with explicit non-goals; ship behind a flag to a few teams

**Points no card teaches yet (write these):**
- *absent*: Pick the surface where users already are and where the agent already has a verified win (alerts and PR reviews today)
- *absent*: Unify the core (session, permissions, tools, trace) before more surfaces; one well-measured loop beats three shallow ones
- *absent*: Define the metric that unlocks widening autonomy
- *mentioned*: Cut scope with explicit non-goals; ship behind a flag to a few teams

**Existing cards to read first (do not duplicate):** `sr-craft:src-scope-negotiation`

**Requires:** Q3, U6 · **Evidence:** inference

## Y12 · W4 · thin · home `system-design:qb.sd.github-cicd-workflow`

**Interviewer question:** Design the build and deploy pipeline of a platform like Vercel: git push to live URL, build cache, build-log streaming.

**A strong answer contains (all points):**
- Webhook to queue to build scheduler with per-team concurrency and a branch queue that skips superseded builds
- Isolated build container per build; cache restored by content key (lockfile, framework); artifacts uploaded to object storage and CDN; deployment record created immutable
- Promotion by alias switch; rollback is repointing; progressive release optional
- Build logs streamed by chunked append log, fan-out to viewers over SSE, retained per policy
- Failure handling: timeouts (45 minutes), retries only for infrastructure errors, clear user-facing errors

**Points no card teaches yet (write these):**
- *mentioned*: Failure handling: timeouts (45 minutes), retries only for infrastructure errors, clear user-facing errors

**Existing cards to read first (do not duplicate):** `system-design:hi-qb-github-cicd-workflow` `test-release:tr-ci-build-systems-incremental-wrong` `test-release:tr-ci-pipeline-design-stages` `cdn-content:content-versioning-rollback-pointer` `cdn-content:content-versioning-deployment-id` `system-design:hi-pt-github-cicd-workflow-8-isolation`

**Requires:** B1, D2, S5 · **Evidence:** CATALOG V4 (SEO only, low); builds, deploy (2026-12-15)

## I10 · W3 · thin · home `cdn-content:security-cost.abuse`

**Interviewer question:** What would a security-anomaly investigation look at?

**A strong answer contains (all points):**
- Traffic spikes by IP, ASN, user agent, path; bot versus human; WAF or firewall rule hits
- Credential stuffing signs (login failures), scraping, DDoS versus legitimate launch traffic
- Actions: rate limits, challenge, block rules; avoid blocking real users; keep a human approving blocks
- Vercel lists firewall and bot-traffic anomaly alerts for priority projects

**Points no card teaches yet (write these):**
- *mentioned*: Traffic spikes by IP, ASN, user agent, path; bot versus human; WAF or firewall rule hits
- *mentioned*: Actions: rate limits, challenge, block rules; avoid blocking real users; keep a human approving blocks

**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-sec-credential-stuffing`

**Requires:** I3 · **Evidence:** alerts (2026-12-15)

## I8 · W3 · missing · home `sr-craft:t05.effective-troubleshooting`

**Interviewer question:** A route got slow after a deploy. Diagnose.

**A strong answer contains (all points):**
- Compare function duration percentiles before and after, per route and deployment; separate your compute time from time waiting on external APIs
- Check cold start share, region mismatch between function and database, payload size, cache hit ratio, and Core Web Vitals on the client side
- Vercel's own Slack example: diagnose a slow route using function durations, external API latency and Core Web Vitals, then open a tested PR

**Points no card teaches yet (write these):**
- *mentioned*: Compare function duration percentiles before and after, per route and deployment; separate your compute time from time waiting on external APIs
- *mentioned*: Check cold start share, region mismatch between function and database, payload size, cache hit ratio, and Core Web Vitals on the client side

**Existing cards to read first (do not duplicate):** `test-release:tr-performance-regression-detection-mechanism`

**Known problems in cited cards (report, do not fix):** `cdn-content:fnd-perf-throughput-tail`: Cited for slow-route diagnosis but is a benchmark/latency-knee card, not a deploy-regression card.; `test-release:tr-performance-regression-detection-mechanism`: Written for inference benchmarks (hardware, precision, batch); the before/after-with-significance method transfers but the web-route framing is absent.

**Requires:** I2, I4 · **Evidence:** agent-slack (2026-12-15)

