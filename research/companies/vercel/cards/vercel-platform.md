# Unit `vercel-platform`: vercel: company and platform

Nodes you own: every node whose id starts with `vercel:company`, `vercel:platform` (and only those).
Leaves to fill: 18. Points to teach: 32.

## B1 · W5 · thin · home `vercel:platform.deployments`

**Interviewer question:** Explain how a git push becomes a live deployment on a platform like Vercel, and how rollback works.

**A strong answer contains (all points):**
- Push triggers a webhook; the platform clones (Vercel: shallow, depth 10), installs, runs the framework build in an isolated container, uploads static assets to the CDN and functions to compute, and creates a deployment with a unique immutable URL
- Environments: local, preview (every branch/PR), production; a production deployment is promoted to serve the production domain (states: READY then PROMOTED; Rolling Releases give a ROLLING partial state)
- Rollback or promote is repointing the production alias to another existing deployment, which is why it is instant; nothing is rebuilt
- Newer commits on the same branch skip older queued builds; monorepos skip unaffected projects
- Other triggers: CLI, deploy hooks, REST API (upload files by SHA-1 digest, then create the deployment)

**Points no card teaches yet (write these):**
- *absent*: Push triggers a webhook; the platform clones (Vercel: shallow, depth 10), installs, runs the framework build in an isolated container, uploads static assets to the CDN and functions to compute, and creates a deployment with a unique immutable URL
- *mentioned*: Environments: local, preview (every branch/PR), production; a production deployment is promoted to serve the production domain (states: READY then PROMOTED; Rolling Releases give a ROLLING partial state)
- *absent*: Newer commits on the same branch skip older queued builds; monorepos skip unaffected projects
- *absent*: Other triggers: CLI, deploy hooks, REST API (upload files by SHA-1 digest, then create the deployment)

**Existing cards to read first (do not duplicate):** `cdn-content:content-versioning-rollback-pointer` `cdn-content:dist-object-storage-key-layout` `cdn-content:content-versioning-deployment-id`

**Known problems in cited cards (report, do not fix):** `k8s:k8s-rollout-strategies-exam`: Cited for deploy/rollback but teaches Kubernetes Deployment strategies (Recreate, RollingUpdate, canary by replica ratio), not push-to-deploy on a managed platform.

**Requires:** I6 · **Evidence:** deploy, builds (read 2026-12-15)

## I2 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** How do you tie a regression to a specific change?

**A strong answer contains (all points):**
- Align the start of the anomaly with deployment, config and flag timestamps; compare the window before and after, per route and per deployment id
- Bisect: between two deployments, diff commits, dependency lock files, environment variables, build output size and runtime version
- Check traffic and dependency explanations before blaming code: a spike in a slow upstream API looks like a code regression
- Vercel's own example question: 'what changed between two builds'

**Points no card teaches yet (write these):**
- *absent*: Vercel's own example question: 'what changed between two builds'

**Existing cards to read first (do not duplicate):** `sr-craft:src-change-risk` `test-release:tr-triage-bisect-git-bisect`

**Requires:** I1 · **Evidence:** blog-agent (read 2026-12-15)

## I5 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** A serverless web app returns 500s. What are the possible causes, and how do you tell them apart?

**A strong answer contains (all points):**
- Application exception (stack trace in logs), function timeout (duration near the configured max), out of memory, cold start plus slow initialisation, failing upstream or external API, database connection exhaustion from many concurrent instances, bad deployment or missing environment variable, platform error
- Tell apart by: which routes and deployments, whether duration distribution shifts, error message class, external API failure metrics, memory counters
- 502/504 point to the gateway or upstream; 500 is usually your code
- Vercel exposes request logs, function metrics and external-API insights; its error-code page was not readable here (page body empty), so the code list is unverified

**Points no card teaches yet (write these):**
- *absent*: Vercel exposes request logs, function metrics and external-API insights; its error-code page was not readable here (page body empty), so the code list is unverified

**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-arch-faas-db-pressure` `system-design:hi-sdx-arch-cold-start` `bagu:bagu-retry-1-what-to-retry`

**Requires:** I4 · **Evidence:** JD D1 '500 errors'; obs, fluid (2026-12-15)

## I6 · W5 · missing · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** A deployment build fails. How do you diagnose and fix it automatically, and when should the agent stop?

**A strong answer contains (all points):**
- Locate the failing phase: clone, install, build, output, deploy; read the first error, not the last line
- Common causes: dependency resolution or lockfile drift, wrong runtime version, missing build-time environment variable, type or lint errors, out of memory, 45-minute build limit, wrong root directory in a monorepo, private package credentials
- Reproduce in a sandbox with the same commands, apply the smallest fix, rerun, then open a PR; never 'fix' by deleting tests or weakening checks
- Stop and hand over when the cause is outside the repo (platform incident, expired credential), after N failed attempts, or when the fix needs a human decision
- Vercel build container: 8 GB memory, 4 CPUs on Pro, 45-minute limit, build cache kept one month (max 5 GB), shallow clone (depth 10)

**Points no card teaches yet (write these):**
- *absent*: Vercel build container: 8 GB memory, 4 CPUs on Pro, 45-minute limit, build cache kept one month (max 5 GB), shallow clone (depth 10)

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-agents-coding-agents-challenge` `python:packaging-lockfile-reproducibility`

**Known problems in cited cards (report, do not fix):** `test-release:tr-triage-signatures-compute`: Cited for build triage but teaches test-failure signature hashing; does not touch build phases, causes or stop rules.; `test-release:tr-flaky-management-detect`: Cited for build triage but teaches flaky-test detection; unrelated to build failures.

**Requires:** I1, S2 · **Evidence:** JD About; builds (read 2026-12-15)

## N2 · W5 · missing · home `vercel:platform.functions`

**Interviewer question:** What does Vercel's Fluid compute change compared with classic serverless, and why does it suit agents?

**A strong answer contains (all points):**
- Multiple concurrent invocations share one function instance (in-function concurrency, Node.js and Python), so I/O-bound work like waiting on an LLM does not strand idle instances
- Billing by Active CPU plus provisioned memory, so time spent awaiting a model is cheap; waitUntil lets work continue after the response
- Isolation is process-level, not a microVM per invocation: a global-state bug can leak between requests; uncaught errors are logged and in-flight requests finish before the process stops
- Durations: default 300 s, up to 800 s on Pro/Enterprise, 1,800 s extended beta; past that use Workflows
- Defaults on for new projects since 2025-04-23; bytecode caching only in production; fail over across zones and then regions (multi-region failover on Enterprise)

**Points no card teaches yet (write these):**
- *absent*: Multiple concurrent invocations share one function instance (in-function concurrency, Node.js and Python), so I/O-bound work like waiting on an LLM does not strand idle instances
- *absent*: Billing by Active CPU plus provisioned memory, so time spent awaiting a model is cheap; waitUntil lets work continue after the response
- *absent*: Isolation is process-level, not a microVM per invocation: a global-state bug can leak between requests; uncaught errors are logged and in-flight requests finish before the process stops
- *absent*: Durations: default 300 s, up to 800 s on Pro/Enterprise, 1,800 s extended beta; past that use Workflows
- *absent*: Defaults on for new projects since 2025-04-23; bytecode caching only in production; fail over across zones and then regions (multi-region failover on Enterprise)

**Known problems in cited cards (report, do not fix):** `system-design:hi-sdx-arch-cold-start`: Cited for Fluid compute but is generic Lambda cold-start; it does not mention in-instance concurrency, Active CPU billing, process-level isolation or Vercel durations.

**Requires:** N1 · **Evidence:** fluid (read 2026-12-15)

## S2 · W5 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Container, gVisor, microVM: compare them as an isolation boundary for untrusted code, and say why Vercel Sandbox uses Firecracker.

**A strong answer contains (all points):**
- Container: namespaces (what a process sees) + cgroups (how much it uses) on the shared host kernel; one kernel bug is an escape, so not enough for hostile code
- gVisor: a user-space kernel intercepts syscalls, shrinking the host attack surface at a compatibility and performance cost
- MicroVM (Firecracker): each sandbox gets its own guest kernel on KVM with a minimal device model; the boundary is the hypervisor, boot is milliseconds, and the guest can run privileged workloads (Docker, FUSE, VPN) with sudo
- Remaining limit: tenants share physical hardware, so cache and timing side channels exist; Vercel says no multi-tenant platform eliminates them and mitigates with processor, kernel and hypervisor controls
- Trade-off to state: stronger isolation costs memory per sandbox (a kernel each) and density

**Points no card teaches yet (write these):**
- *absent*: Remaining limit: tenants share physical hardware, so cache and timing side channels exist; Vercel says no multi-tenant platform eliminates them and mitigates with processor, kernel and hypervisor controls

**Existing cards to read first (do not duplicate):** `k8s:k8s-namespaces-cgroups-notes` `k8s:k8s-sandbox-runtimeclass-exam` `k8s:k8s-isolation-layers-notes` `system-design:hi-pt-github-cicd-workflow-8-isolation` `system-design:hi-c-sd-leetcode-b01-sandbox-beyond-containers`

**Known problems in cited cards (report, do not fix):** `k8s:k8s-sandbox-runtimeclass-exam`: About Kubernetes RuntimeClass plumbing, not why Firecracker; teaches gVisor/Kata only as a table row.; `system-design:hi-sdx-arch-cold-start`: About Lambda cold start; says nothing about isolation strength.

**Requires:** S1 · **Evidence:** sbx-concepts, sbx-sec (read 2026-12-15)

## B2 · W4 · missing · home `vercel:platform.deployments`

**Interviewer question:** Environment variables and secrets in builds and at runtime: what can go wrong?

**A strong answer contains (all points):**
- Variables are scoped per environment (preview, production, custom); changing one needs a new deployment to take effect
- Build-time versus runtime visibility; public-prefixed variables are inlined into client bundles and are therefore public
- Secrets are redacted in build logs (32+ characters), but redaction is not a security boundary
- Missing variable at build is a common build failure; the agent may read variables (auto-approved on Vercel) but must not repeat values

**Points no card teaches yet (write these):**
- *absent*: Variables are scoped per environment (preview, production, custom); changing one needs a new deployment to take effect
- *absent*: Build-time versus runtime visibility; public-prefixed variables are inlined into client bundles and are therefore public
- *absent*: Secrets are redacted in build logs (32+ characters), but redaction is not a security boundary
- *mentioned*: Missing variable at build is a common build failure; the agent may read variables (auto-approved on Vercel) but must not repeat values

**Existing cards to read first (do not duplicate):** `ai-dev:aid-secrets-where`

**Known problems in cited cards (report, do not fix):** `ai-dev:aid-secrets-where`: Teaches keeping secrets out of an agent's prompt, repo and logs; it is not about build-time vs runtime variables or client-bundle inlining, so it covers only the 'agent must not repeat values' half of P4.

**Requires:** B1, G5 · **Evidence:** builds, agent-perm (2026-12-15)

## I3 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Design anomaly detection for error rates and usage. What is the baseline, what makes an alert fire, and how do you limit noise?

**A strong answer contains (all points):**
- Compare the latest short window with a baseline of the same signal (rolling 24 h, same hour last week) and its variance; require minimum traffic
- Vercel's built-in monitors: error anomaly compares each completed 5-minute interval per route and status group with the trailing 24-hour baseline, lower-impact anomalies wait for a second interval; usage anomaly fires when 15-minute usage is over 4 standard deviations above both the 24-hour and 7-day averages
- Severity decides who is notified; only Medium and High anomalies start automatic AI investigations
- Noise control: multi-window burn rates, minimum activity thresholds, grouping and dedup, hysteresis; precision and recall of alerts

**Points no card teaches yet (write these):**
- *absent*: Vercel's built-in monitors: error anomaly compares each completed 5-minute interval per route and status group with the trailing 24-hour baseline, lower-impact anomalies wait for a second interval; usage anomaly fires when 15-minute usage is over 4 standard deviations above both the 24-hour and 7-day averages

**Existing cards to read first (do not duplicate):** `payments:pay-platform-observability-flow` `payments:pay-platform-observability-tradeoffs` `cdn-content:reliability-alerting-multiwindow-burn` `sr-craft:src-alert-quality` `system-design:hi-pt-metrics-monitoring-alerts-9-alert-state`

**Known problems in cited cards (report, do not fix):** `payments:pay-platform-observability-flow`: Payments-specific framing; baseline/min-sample maths transfers but no web-service or Vercel example.

**Requires:** nothing · **Evidence:** alerts, agent-inv (2026-12-15)

## I9 · W4 · missing · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** What does a good investigation report look like?

**A strong answer contains (all points):**
- Lead with the finding and confidence; list evidence as specific log lines, metric panels and deployment ids a human can open
- Separate what is known, what is inferred and what could not be checked
- Give next steps ordered by risk: mitigation, fix, follow-up; do not claim a cause the evidence does not show
- Blameless tone; stream partial findings early (Vercel shows the analysis streaming in the alert page)

**Points no card teaches yet (write these):**
- *mentioned*: Blameless tone; stream partial findings early (Vercel shows the analysis streaming in the alert page)

**Existing cards to read first (do not duplicate):** `sr-craft:src-blameless-postmortem` `ai-literacy:ail-use-hallucination-four-defenses`

**Known problems in cited cards (report, do not fix):** `sr-craft:src-postmortem-action-items`: Cited for an investigation report but it is about follow-through on postmortem action items, a different artifact.; `sr-craft:src-blameless-postmortem`: Teaches the postmortem, not a live agent investigation report; blameless tone is the only shared point.

**Requires:** I1, F5 · **Evidence:** agent-inv (2026-12-15)

## N4 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Point a custom domain at a deployment. What DNS records are involved and why can it take time to work?

**A strong answer contains (all points):**
- A (IPv4), CNAME for subdomains, ALIAS or HTTPS records at the apex because CNAME cannot sit at the zone apex; TXT for verification; CAA limits who may issue certificates; Vercel does not support IPv6 (AAAA)
- TTL controls how long resolvers cache; lower it about a day before a change; negative answers are cached too
- Certificate issuance depends on correct DNS (ACME challenge); misconfigured records are the usual cause
- Either use the provider's nameservers or add records at your DNS host

**Points no card teaches yet (write these):**
- *mentioned*: A (IPv4), CNAME for subdomains, ALIAS or HTTPS records at the apex because CNAME cannot sit at the zone apex; TXT for verification; CAA limits who may issue certificates; Vercel does not support IPv6 (AAAA)

**Existing cards to read first (do not duplicate):** `bagu:bagu-dns-1-resolve-ttl` `system-design:hi-sdx-dns-negative-caching`

**Known problems in cited cards (report, do not fix):** `bagu:bagu-tls-handshake-1-ecdhe-cert`: Cited for certificate issuance but teaches the TLS handshake and chain validation; ACME issuance and DNS dependence are absent.; `cdn-content:net-setup-diagnosis`: Cited for DNS/TLS but teaches layer-by-layer diagnosis of connection failures, not custom-domain setup.

**Requires:** N3 · **Evidence:** dns (read 2026-12-15)

## N5 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Next.js rendering modes: static, server-rendered, incremental, streaming. What runs where, and what breaks?

**A strong answer contains (all points):**
- Static generation at build time; server rendering per request in a function; incremental static regeneration serves cached pages and regenerates after a TTL or on demand; streaming sends HTML and React Server Component payload in chunks
- Why it matters to an operator: which routes hit functions (cost, cold start, timeouts), which are served from CDN, which cache entries go stale after a deploy
- Framework-defined infrastructure: Vercel derives functions, routes and caches from the framework output, so an agent debugging an app must know the framework's conventions
- Hold at concept level: Chi codes Python; TypeScript syntax is not drilled

**Points no card teaches yet (write these):**
- *absent*: Framework-defined infrastructure: Vercel derives functions, routes and caches from the framework output, so an agent debugging an app must know the framework's conventions

**Existing cards to read first (do not duplicate):** `cdn-content:content-rendering-mode-choice` `cdn-content:content-rendering-personalization-leak` `cdn-content:content-ppr-boundary-placement` `cdn-content:content-rendering-hydration-budget` `cdn-content:content-isr-on-demand-invalidation`

**Requires:** N3 · **Evidence:** JD B3; blog-agent 'Framework-defined infrastructure' (2026-12-15)

## O4 · W4 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** What does an LLM gateway do for you, and how should fallbacks behave?

**A strong answer contains (all points):**
- One API and key for many providers, routing, rate limits, budgets, logs of every attempt, cost tracking
- Fallback only on retryable errors; the backup model must be evaluated and may need another prompt; check capability parity (tools, structured output, context length)
- Vercel AI Gateway: zero markup, BYOK, budgets reject with 402 once exceeded, OIDC auth on Vercel, request logs show every routing attempt

**Points no card teaches yet (write these):**
- *absent*: Vercel AI Gateway: zero markup, BYOK, budgets reject with 402 once exceeded, OIDC auth on Vercel, request logs show every routing attempt

**Existing cards to read first (do not duplicate):** `ai-eng:aie-gateway-responsibilities` `ai-eng:aie-gateway-fallback-design` `ml-system-design:msd-llm-platform-gateway-routing-overview` `ai-eng:aie-routing-cascade-basics` `bagu:bagu-llm-api-gateway-1-stream-limit-retry`

**Requires:** O2 · **Evidence:** gw (2026-12-15)

## V6 · W4 · missing · home `vercel:platform.observability`

**Interviewer question:** What can an agent read from Vercel's observability, and how?

**A strong answer contains (all points):**
- Data: runtime and request logs, function invocations, CDN requests, external API requests, middleware, AI Gateway requests, build diagnostics, ISR, queues, custom metrics; most metrics, longer retention and latency breakdown need Observability Plus
- Agent-friendly access: CLI commands return JSON (vercel logs requests --query 'httpStatus:500' --json, vercel curl --trace, vercel metrics schema, vercel alerts, vercel monitors); docs and knowledge-base search from the terminal; an Observability MCP exists at project level
- Event accounting: one request can create several events (CDN, middleware, function, external API, gateway) counted per team
- Retention periods and rate limits for programmatic access were not found on the pages read

**Points no card teaches yet (write these):**
- *absent*: Data: runtime and request logs, function invocations, CDN requests, external API requests, middleware, AI Gateway requests, build diagnostics, ISR, queues, custom metrics; most metrics, longer retention and latency breakdown need Observability Plus
- *absent*: Agent-friendly access: CLI commands return JSON (vercel logs requests --query 'httpStatus:500' --json, vercel curl --trace, vercel metrics schema, vercel alerts, vercel monitors); docs and knowledge-base search from the terminal; an Observability MCP exists at project level
- *absent*: Event accounting: one request can create several events (CDN, middleware, function, external API, gateway) counted per team
- *absent*: Retention periods and rate limits for programmatic access were not found on the pages read

**Requires:** I4, C2 · **Evidence:** obs, alerts (read 2026-12-15)

## B3 · W3 · thin · home `vercel:platform.deployments`

**Interviewer question:** How do CI caching and monorepo builds change failure modes and cost?

**A strong answer contains (all points):**
- Cache keyed on lockfile and inputs; a stale or poisoned cache gives non-reproducible builds
- Monorepo: build only affected projects (Vercel skips unaffected projects automatically; an ignored-build script is the manual option)
- Build limits and concurrency slots cause queueing, not failure

**Points no card teaches yet (write these):**
- *mentioned*: Monorepo: build only affected projects (Vercel skips unaffected projects automatically; an ignored-build script is the manual option)
- *absent*: Build limits and concurrency slots cause queueing, not failure

**Existing cards to read first (do not duplicate):** `test-release:tr-ci-build-systems-incremental-wrong` `test-release:tr-ci-pipeline-design-stages`

**Requires:** B1 · **Evidence:** builds (2026-12-15)

## D8 · W3 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** Workflow, queue, cron or a plain background job: how do you choose?

**A strong answer contains (all points):**
- Workflow: several steps whose results must survive crashes, waits from minutes to months, or pauses for an event
- Queue: independent jobs that each need reliable delivery with retries; cron: start work on a schedule (and a schedule can start a workflow)
- Plain function: finishes inside one request and may be repeated freely; Vercel Functions cap duration (300s default, 800s on Pro, 1800s extended beta)

**Points no card teaches yet (write these):**
- *mentioned*: Plain function: finishes inside one request and may be repeated freely; Vercel Functions cap duration (300s default, 800s on Pro, 1800s extended beta)

**Existing cards to read first (do not duplicate):** `system-design:hi-sd-temporal-8-when-to-use` `system-design:hi-tt-job-scheduler-cron-history` `ai-eng:aie-async-long-calls`

**Requires:** D2 · **Evidence:** wf FAQ, fluid (2026-12-15)

## I10 · W3 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** What would a security-anomaly investigation look at?

**A strong answer contains (all points):**
- Traffic spikes by IP, ASN, user agent, path; bot versus human; WAF or firewall rule hits
- Credential stuffing signs (login failures), scraping, DDoS versus legitimate launch traffic
- Actions: rate limits, challenge, block rules; avoid blocking real users; keep a human approving blocks
- Vercel lists firewall and bot-traffic anomaly alerts for priority projects

**Points no card teaches yet (write these):**
- *absent*: Vercel lists firewall and bot-traffic anomaly alerts for priority projects

**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-sec-credential-stuffing`

**Requires:** I3 · **Evidence:** alerts (2026-12-15)

## I8 · W3 · missing · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** A route got slow after a deploy. Diagnose.

**A strong answer contains (all points):**
- Compare function duration percentiles before and after, per route and deployment; separate your compute time from time waiting on external APIs
- Check cold start share, region mismatch between function and database, payload size, cache hit ratio, and Core Web Vitals on the client side
- Vercel's own Slack example: diagnose a slow route using function durations, external API latency and Core Web Vitals, then open a tested PR

**Points no card teaches yet (write these):**
- *absent*: Vercel's own Slack example: diagnose a slow route using function durations, external API latency and Core Web Vitals, then open a tested PR

**Existing cards to read first (do not duplicate):** `test-release:tr-performance-regression-detection-mechanism`

**Known problems in cited cards (report, do not fix):** `cdn-content:fnd-perf-throughput-tail`: Cited for slow-route diagnosis but is a benchmark/latency-knee card, not a deploy-regression card.; `test-release:tr-performance-regression-detection-mechanism`: Written for inference benchmarks (hardware, precision, batch); the before/after-with-significance method transfers but the web-route framing is absent.

**Requires:** I2, I4 · **Evidence:** agent-slack (2026-12-15)

## U5 · W3 · thin · home `a vercel node of your unit (pick by topic)`

**Interviewer question:** What changes when the same agent runs in a CLI?

**A strong answer contains (all points):**
- Interactive TTY versus non-interactive: streaming text, spinners, approval prompts versus flags and exit codes
- Machine-readable output (--json) because other agents and scripts call the CLI; Vercel CLI exposes logs, metrics, curl --trace and docs/kb search in JSON for coding agents
- Auth by device or token flow; secrets in the keychain
- Idempotent commands and clear errors

**Points no card teaches yet (write these):**
- *mentioned*: Machine-readable output (--json) because other agents and scripts call the CLI; Vercel CLI exposes logs, metrics, curl --trace and docs/kb search in JSON for coding agents

**Existing cards to read first (do not duplicate):** `ai-dev:aid-headless-batch`

**Requires:** U1 · **Evidence:** obs, agent (2026-12-15)

