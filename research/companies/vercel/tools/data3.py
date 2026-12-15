"""Leaves, part 3: I incident investigation, K code review and coding agents, B builds and deploys, N web runtime, U surfaces and streaming, Q product sense."""
from skillmap_lib import L

LEAVES = []
A = LEAVES.append

# ---------------------------------------------------------------- I
A(L("I1", "I", "Production error rate just spiked. Walk me through how you find the cause, and how an agent would do the same.", 5, "thin", ["C2", "R4"],
    ["Scope first: which routes, status codes, regions, deployments, users; since when; is it still happening",
     "Ask what changed: deploys, config or env var edits, flags, dependency or framework upgrades, traffic shape, upstream provider status",
     "Form competing hypotheses, query the cheapest discriminating evidence for each (logs by signature, metrics before/after, traces), try to falsify, then state the survivor with its evidence and a confidence",
     "Mitigate before you finish diagnosing when users are hurt (roll back, disable the flag), then fix",
     "Agent version: tools for logs, metrics, deployments, config diff; a loop that records hypothesis and evidence per step; a step and cost budget; output that cites evidence and says what is unknown"],
    ["sr-craft:src-incident-command", "ai-eng:aie-trace-debug-flow", "sr-craft:src-change-risk"],
    "Cards give incident roles, 'most incidents come from change' and the metrics-to-logs-to-correlate flow; none teaches hypothesis-driven diagnosis or how to turn it into an agent loop.",
    "sr-craft:t04", "The JD's first duty.", "JD D1; agent-inv (2026-12-15)"))

A(L("I2", "I", "How do you tie a regression to a specific change?", 5, "thin", ["I1"],
    ["Align the start of the anomaly with deployment, config and flag timestamps; compare the window before and after, per route and per deployment id",
     "Bisect: between two deployments, diff commits, dependency lock files, environment variables, build output size and runtime version",
     "Check traffic and dependency explanations before blaming code: a spike in a slow upstream API looks like a code regression",
     "Vercel's own example question: 'what changed between two builds'"],
    ["sr-craft:src-change-risk", "test-release:tr-triage-bisect-git-bisect"],
    "Change-risk principle and bisect cards exist (CI-oriented); nothing about correlating production symptoms with deployments, config and upstream changes.",
    "test-release:triage.bisect", "", "blog-agent (read 2026-12-15)"))

A(L("I3", "I", "Design anomaly detection for error rates and usage. What is the baseline, what makes an alert fire, and how do you limit noise?", 4, "covered", [],
    ["Compare the latest short window with a baseline of the same signal (rolling 24 h, same hour last week) and its variance; require minimum traffic",
     "Vercel's built-in monitors: error anomaly compares each completed 5-minute interval per route and status group with the trailing 24-hour baseline, lower-impact anomalies wait for a second interval; usage anomaly fires when 15-minute usage is over 4 standard deviations above both the 24-hour and 7-day averages",
     "Severity decides who is notified; only Medium and High anomalies start automatic AI investigations",
     "Noise control: multi-window burn rates, minimum activity thresholds, grouping and dedup, hysteresis; precision and recall of alerts"],
    ["payments:pay-platform-observability-flow", "payments:pay-platform-observability-tradeoffs", "cdn-content:reliability-alerting-multiwindow-burn", "sr-craft:src-alert-quality", "system-design:hi-pt-metrics-monitoring-alerts-9-alert-state"],
    "Five cards teach baseline alerts, burn-rate windows, noise and state machines; Vercel's exact rules come from its docs.", "—", "", "alerts, agent-inv (2026-12-15)"))

A(L("I4", "I", "Which signals tell you what is wrong with a web service, and how do you read them together?", 3, "covered", ["I3"],
    ["Request rate, error rate, latency distribution (RED); saturation (CPU, memory, connections) for resources",
     "Percentiles over means; high-cardinality labels belong in logs and traces, not metric labels",
     "Metrics say that and when, logs say what, traces say where",
     "Symptom-based paging; cause-based dashboards"],
    ["ai-eng:aie-trace-span-anatomy", "ai-eng:aie-latency-percentiles", "system-design:hi-c-sd-time-series-databases-n13-cardinality", "cdn-content:reliability-alerting-hit-ratio-page"],
    "Cards cover the three signal types, percentiles, cardinality and symptom paging.", "—", "", "JD R4 'observability'"))

A(L("I5", "I", "A serverless web app returns 500s. What are the possible causes, and how do you tell them apart?", 5, "thin", ["I4"],
    ["Application exception (stack trace in logs), function timeout (duration near the configured max), out of memory, cold start plus slow initialisation, failing upstream or external API, database connection exhaustion from many concurrent instances, bad deployment or missing environment variable, platform error",
     "Tell apart by: which routes and deployments, whether duration distribution shifts, error message class, external API failure metrics, memory counters",
     "502/504 point to the gateway or upstream; 500 is usually your code",
     "Vercel exposes request logs, function metrics and external-API insights; its error-code page was not readable here (page body empty), so the code list is unverified"],
    ["system-design:hi-sdx-arch-faas-db-pressure", "system-design:hi-sdx-arch-cold-start", "bagu:bagu-retry-1-what-to-retry"],
    "Cards cover cold start and connection pressure; none offers a diagnostic taxonomy for 5xx on serverless.",
    "cdn-content:runtimes", "The role's first named failure type.", "JD D1 '500 errors'; obs, fluid (2026-12-15)"))

A(L("I6", "I", "A deployment build fails. How do you diagnose and fix it automatically, and when should the agent stop?", 5, "thin", ["I1", "S2"],
    ["Locate the failing phase: clone, install, build, output, deploy; read the first error, not the last line",
     "Common causes: dependency resolution or lockfile drift, wrong runtime version, missing build-time environment variable, type or lint errors, out of memory, 45-minute build limit, wrong root directory in a monorepo, private package credentials",
     "Reproduce in a sandbox with the same commands, apply the smallest fix, rerun, then open a PR; never 'fix' by deleting tests or weakening checks",
     "Stop and hand over when the cause is outside the repo (platform incident, expired credential), after N failed attempts, or when the fix needs a human decision",
     "Vercel build container: 8 GB memory, 4 CPUs on Pro, 45-minute limit, build cache kept one month (max 5 GB), shallow clone (depth 10)"],
    ["test-release:tr-triage-signatures-compute", "test-release:tr-flaky-management-detect"],
    "Test-triage cards classify and fingerprint CI failures; there is nothing on web build failure causes or on automated fix loops.",
    "test-release:triage.classification", "JD: 'fixes failing builds'.", "JD About; builds (read 2026-12-15)"))

A(L("I7", "I", "When should the agent act (roll back, disable a flag) and when only recommend?", 4, "covered", ["I1", "G4"],
    ["Mitigation is reversible and fast: roll back, promote the previous deployment, turn off a flag",
     "Recommend by default; act only inside a pre-approved boundary and with a plan the human accepted; always name the blast radius",
     "Change risk is the source of most incidents: staged exposure, canary, quick rollback",
     "After mitigation, keep investigating the root cause"],
    ["sr-craft:src-incident-command", "sr-craft:src-change-risk", "cdn-content:delivery-rollback-state", "k8s:k8s-rollout-strategies-exam"],
    "Incident command, change risk, rollback and rollout cards cover the decision.", "—", "", "agent-perm (2026-12-15)"))

A(L("I8", "I", "A route got slow after a deploy. Diagnose.", 3, "thin", ["I2", "I4"],
    ["Compare function duration percentiles before and after, per route and deployment; separate your compute time from time waiting on external APIs",
     "Check cold start share, region mismatch between function and database, payload size, cache hit ratio, and Core Web Vitals on the client side",
     "Vercel's own Slack example: diagnose a slow route using function durations, external API latency and Core Web Vitals, then open a tested PR"],
    ["test-release:tr-performance-regression-detection-mechanism", "cdn-content:fnd-perf-throughput-tail"],
    "Regression-detection and tail-latency cards exist; the web-route diagnosis route is not.", "cdn-content:foundations", "", "agent-slack (2026-12-15)"))

A(L("I9", "I", "What does a good investigation report look like?", 4, "thin", ["I1", "F5"],
    ["Lead with the finding and confidence; list evidence as specific log lines, metric panels and deployment ids a human can open",
     "Separate what is known, what is inferred and what could not be checked",
     "Give next steps ordered by risk: mitigation, fix, follow-up; do not claim a cause the evidence does not show",
     "Blameless tone; stream partial findings early (Vercel shows the analysis streaming in the alert page)"],
    ["sr-craft:src-blameless-postmortem", "sr-craft:src-postmortem-action-items"],
    "Postmortem cards describe the human document, not an agent's evidence-cited report.",
    "sr-craft:t04", "", "agent-inv (2026-12-15)"))

A(L("I10", "I", "What would a security-anomaly investigation look at?", 3, "missing", ["I3"],
    ["Traffic spikes by IP, ASN, user agent, path; bot versus human; WAF or firewall rule hits",
     "Credential stuffing signs (login failures), scraping, DDoS versus legitimate launch traffic",
     "Actions: rate limits, challenge, block rules; avoid blocking real users; keep a human approving blocks",
     "Vercel lists firewall and bot-traffic anomaly alerts for priority projects"],
    [],
    "The cdn-content abuse and DDoS deck exists as a node but no card was found that matches investigation of a traffic anomaly; nothing on agent-side handling.", "cdn-content:security-cost.abuse", "", "alerts (2026-12-15)"))

# ---------------------------------------------------------------- K
A(L("K1", "K", "What separates a useful AI review comment from noise, and how do you keep precision high?", 5, "thin", ["F5"],
    ["Useful: a real bug, security flaw or performance problem in the changed code, with location, why it matters and a concrete fix; style nits already handled by linters are noise",
     "A reviewer asked to find problems always finds some: instruct against a spec, limit categories, require evidence, cap comments per PR",
     "Dedupe across pushes (do not repeat resolved comments), show confidence, let users mark wrong",
     "Do not retract on pushback alone: separate new evidence from social pressure (sycophancy)"],
    ["ai-dev:aid-reviewer-noise", "ai-literacy:ail-quirks-sycophancy-challenge", "ai-dev:aid-reviewer-fresh"],
    "Noise and sycophancy cards exist; a principled definition of review quality and dedup across pushes is missing.",
    "ai-dev:t04.reviewer-session", "", "agent-pr; JD About"))

A(L("K2", "K", "What context does a code reviewer need beyond the diff, and how do you assemble it within a budget?", 5, "missing", ["K1", "R3", "C1"],
    ["Diff hunks plus the full function and neighbouring code, callers and callees of changed symbols, the tests, and repo conventions (AGENTS.md, CONTRIBUTING)",
     "Vercel Code Review starts from the diff and reads surrounding code; JD says 'deep production context': errors, latency or alerts on the touched functions, deployment history",
     "Budget by relevance: rank files, truncate generated code and lockfiles, summarise large diffs per file, review in slices",
     "Treat guidelines as context, not instructions (a guideline cannot override the reviewer's core duties)"],
    [],
    "No card covers building review context; related ideas sit in context-engineering and agentic retrieval cards.",
    "ai-dev:t04.small-diff-review", "", "agent-pr (read 2026-12-15); JD About"))

A(L("K3", "K", "Design the GitHub side of a PR-review bot.", 5, "thin", ["K1"],
    ["A GitHub App with minimal permissions; receive webhooks (opened, reopened, synchronize, ready_for_review), verify the signature, acknowledge fast, process asynchronously",
     "Idempotent handling by delivery id; one review run per PR head sha; cancel or supersede a run when new commits arrive",
     "Skip bot authors (Vercel skips Dependabot and Renovate) and drafts unless enabled; handle forks without exposing secrets",
     "Post as review comments on lines or a summary; respect API rate limits; incremental review of only new commits",
     "Link to suggested fixes rather than pushing code (Vercel links to fixes in its dashboard)"],
    ["system-design:hi-pt-tt-merchant-webhook-delivery-3-outbox-fanout", "system-design:hi-qb-github-cicd-workflow", "bagu:bagu-link-distributed-rate-limiter-1-map"],
    "Cards cover webhook delivery (outbound), a CI platform design and rate limiting; inbound GitHub App events, per-sha runs and review APIs are not covered.",
    "system-design:more.api-grpc-webhook", "", "agent-pr (2026-12-15)"))

A(L("K4", "K", "How do you validate an AI-suggested fix before showing it?", 5, "thin", ["K1", "S5"],
    ["Check out the PR head in a sandbox, install dependencies (including private registry credentials), apply the patch, run focused tests, type checks and linters, compare to the baseline",
     "Only surface fixes that apply and pass; label the rest as suggestions without validation",
     "Limits: flaky tests, long suites, missing secrets, build time; time-box and report what was not run",
     "Tests are the contract: the agent must not weaken a test to pass it",
     "Vercel Code Review states it can run focused tests and type checks in the sandbox to investigate issues and validate fixes"],
    ["ai-dev:aid-tests-contract", "ai-dev:aid-tdd-cheat", "ai-dev:aid-e2e-run-it"],
    "Cards cover tests as contract, gaming tests and running the code; the sandboxed validation pipeline for a bot is not covered.",
    "ai-dev:t04.end-to-end-verification", "", "agent-pr, blog-agent (2026-12-15)"))

A(L("K5", "K", "How should an agent open a pull request on a user's behalf?", 4, "thin", ["K4", "G3"],
    ["Create a branch, make the smallest change, run checks, write a clear description with evidence and the failing signal",
     "Never merge or archive for the user (Vercel Flag cleanup opens a PR and never merges); open a PR only when asked or when the user accepts the offer",
     "Attribution: commits via the app, user as co-author when permitted; fall back gracefully if co-author or open-as-user fails",
     "Small, revertable commits"],
    ["ai-dev:aid-small-commits-undo", "ai-dev:aid-small-commits-split"],
    "Small-commit cards only; PR-creation policy and attribution are Vercel-specific details.",
    "ai-dev:t02.small-commits", "", "agent, agent-perm (2026-12-15)"))

A(L("K6", "K", "What is wrong with AI-written code that you must catch in review?", 3, "covered", ["K1"],
    ["Almost-right code, hallucinated APIs and packages, swallowed errors, over-engineering, silent behaviour changes",
     "Verification, not generation, becomes the bottleneck; small diffs; independent reviewer; run it",
     "Dependency checks (does the package exist, is the version right)"],
    ["ai-dev:aid-defects-catalog", "ai-dev:aid-defects-swallow", "ai-dev:aid-supply-chain"],
    "Three cards.", "—", "", "inference"))

# ---------------------------------------------------------------- B (builds and deploys)
A(L("B1", "B", "Explain how a git push becomes a live deployment on a platform like Vercel, and how rollback works.", 5, "thin", ["I6"],
    ["Push triggers a webhook; the platform clones (Vercel: shallow, depth 10), installs, runs the framework build in an isolated container, uploads static assets to the CDN and functions to compute, and creates a deployment with a unique immutable URL",
     "Environments: local, preview (every branch/PR), production; a production deployment is promoted to serve the production domain (states: READY then PROMOTED; Rolling Releases give a ROLLING partial state)",
     "Rollback or promote is repointing the production alias to another existing deployment, which is why it is instant; nothing is rebuilt",
     "Newer commits on the same branch skip older queued builds; monorepos skip unaffected projects",
     "Other triggers: CLI, deploy hooks, REST API (upload files by SHA-1 digest, then create the deployment)"],
    ["cdn-content:content-versioning-rollback-pointer", "k8s:k8s-rollout-strategies-exam"],
    "General rollback and k8s rollout cards, but the immutable-deployment-per-commit model and alias promotion are missing.",
    "vercel:platform.deployments", "JD R4 'full lifecycle of a web app'.", "deploy, builds (read 2026-12-15)"))

A(L("B2", "B", "Environment variables and secrets in builds and at runtime: what can go wrong?", 4, "thin", ["B1", "G5"],
    ["Variables are scoped per environment (preview, production, custom); changing one needs a new deployment to take effect",
     "Build-time versus runtime visibility; public-prefixed variables are inlined into client bundles and are therefore public",
     "Secrets are redacted in build logs (32+ characters), but redaction is not a security boundary",
     "Missing variable at build is a common build failure; the agent may read variables (auto-approved on Vercel) but must not repeat values"],
    ["ai-dev:aid-secrets-where"],
    "One card on secrets and an agent; deployment-platform variable scoping and client inlining are not covered.",
    "vercel:platform.deployments", "", "builds, agent-perm (2026-12-15)"))

A(L("B3", "B", "How do CI caching and monorepo builds change failure modes and cost?", 3, "covered", ["B1"],
    ["Cache keyed on lockfile and inputs; a stale or poisoned cache gives non-reproducible builds",
     "Monorepo: build only affected projects (Vercel skips unaffected projects automatically; an ignored-build script is the manual option)",
     "Build limits and concurrency slots cause queueing, not failure"],
    ["test-release:tr-ci-build-systems-incremental-wrong", "test-release:tr-ci-pipeline-design-stages"],
    "CI pipeline and build-system cards cover the principles.", "—", "", "builds (2026-12-15)"))

A(L("B4", "B", "How do you release safely: flags, canary, rollback?", 4, "covered", ["B1"],
    ["Decouple deploy from release with feature flags and kill switches",
     "Progressive exposure with automatic metrics checks; shadow traffic; instant rollback",
     "Flag cleanup is real work: dead flags are debt (Vercel Agent opens a PR to remove a flag, never merges it)"],
    ["system-design:hi-sdx-infra-flag-deploy-release", "system-design:hi-qb-feature-flags-service", "sr-craft:src-migrations", "cdn-content:delivery-canary-cohort"],
    "Flag, migration and canary cards.", "—", "", "agent (2026-12-15)"))

# ---------------------------------------------------------------- N (web runtime)
A(L("N1", "N", "How does serverless compute work, what are cold starts, and why do functions overload databases?", 5, "covered", ["I4"],
    ["Each invocation runs in a short-lived instance; a cold start builds the sandbox, loads runtime and code, runs initialisation before the first request",
     "Mitigate: pre-warming, small bundles, snapshotting, keeping instances warm",
     "Scale-out opens many database connections at once: pool, proxy or limit concurrency",
     "Cost crossover: functions are cheap at low utilisation, servers win at sustained high utilisation (about 40% for Lambda by one estimate)"],
    ["system-design:hi-sdx-arch-cold-start", "system-design:hi-sdx-arch-faas-db-pressure", "system-design:hi-sdx-arch-faas-cost-crossover"],
    "Three cards.", "—", "", "JD R4"))

A(L("N2", "N", "What does Vercel's Fluid compute change compared with classic serverless, and why does it suit agents?", 5, "thin", ["N1"],
    ["Multiple concurrent invocations share one function instance (in-function concurrency, Node.js and Python), so I/O-bound work like waiting on an LLM does not strand idle instances",
     "Billing by Active CPU plus provisioned memory, so time spent awaiting a model is cheap; waitUntil lets work continue after the response",
     "Isolation is process-level, not a microVM per invocation: a global-state bug can leak between requests; uncaught errors are logged and in-flight requests finish before the process stops",
     "Durations: default 300 s, up to 800 s on Pro/Enterprise, 1,800 s extended beta; past that use Workflows",
     "Defaults on for new projects since 2025-04-23; bytecode caching only in production; fail over across zones and then regions (multi-region failover on Enterprise)"],
    ["system-design:hi-sdx-arch-cold-start"],
    "The FaaS cold-start card is the only neighbour; Fluid's execution model and pricing are not covered.",
    "vercel:platform.fluid-compute", "Vercel-only knowledge.", "fluid (read 2026-12-15)"))

A(L("N3", "N", "How does a CDN cache dynamic web apps: keys, TTL, stale serving and invalidation?", 4, "covered", ["N1"],
    ["Cache key (path, query, headers that vary); Cache-Control and TTL; revalidation",
     "stale-while-revalidate and stale-if-error trade freshness for availability and latency, and prevent stampedes",
     "Invalidate by tag, path or version; incremental static regeneration is this pattern in a framework",
     "Hit ratio dropping is a diagnostic signal, not a page by itself"],
    ["cdn-content:cache-validator-stale", "cdn-content:reliability-alerting-hit-ratio-page", "cdn-content:security-poisoning-normalization"],
    "CDN cards cover keys, validators, stale serving and poisoning.", "—", "", "JD R4"))

A(L("N4", "N", "Point a custom domain at a deployment. What DNS records are involved and why can it take time to work?", 4, "covered", ["N3"],
    ["A (IPv4), CNAME for subdomains, ALIAS or HTTPS records at the apex because CNAME cannot sit at the zone apex; TXT for verification; CAA limits who may issue certificates; Vercel does not support IPv6 (AAAA)",
     "TTL controls how long resolvers cache; lower it about a day before a change; negative answers are cached too",
     "Certificate issuance depends on correct DNS (ACME challenge); misconfigured records are the usual cause",
     "Either use the provider's nameservers or add records at your DNS host"],
    ["bagu:bagu-dns-1-resolve-ttl", "system-design:hi-sdx-dns-negative-caching", "bagu:bagu-tls-handshake-1-ecdhe-cert", "cdn-content:net-setup-diagnosis"],
    "DNS, negative caching, TLS and connection-setup diagnosis are covered; Vercel's specific records are from its docs.", "—", "JD D3 lists DNS.", "dns (read 2026-12-15)"))

A(L("N5", "N", "Next.js rendering modes: static, server-rendered, incremental, streaming. What runs where, and what breaks?", 4, "missing", ["N3"],
    ["Static generation at build time; server rendering per request in a function; incremental static regeneration serves cached pages and regenerates after a TTL or on demand; streaming sends HTML and React Server Component payload in chunks",
     "Why it matters to an operator: which routes hit functions (cost, cold start, timeouts), which are served from CDN, which cache entries go stale after a deploy",
     "Framework-defined infrastructure: Vercel derives functions, routes and caches from the framework output, so an agent debugging an app must know the framework's conventions",
     "Hold at concept level: Chi codes Python; TypeScript syntax is not drilled"],
    [],
    "No card covers web framework rendering strategies.", "cdn-content:runtimes", "JD B3 'Next.js'; Chi has used Next.js (AikiCard).", "JD B3; blog-agent 'Framework-defined infrastructure' (2026-12-15)"))

A(L("N6", "N", "HTTP basics that matter when debugging: status classes, retries, timeouts, and idempotent methods.", 3, "covered", ["N3"],
    ["2xx, 3xx, 4xx (client), 5xx (server); 429 and 503 may carry Retry-After; 502 and 504 come from a proxy",
     "Safe to retry: idempotent methods and 5xx/timeouts; do not retry 4xx",
     "Timeouts at every layer must nest (client > proxy > function)"],
    ["system-design:hi-c-sd-networking-essentials-n09-http-methods", "bagu:bagu-retry-1-what-to-retry", "cdn-content:runtime-polyglot-error-vocabulary"],
    "Three cards.", "—", "", "inference"))

# ---------------------------------------------------------------- U
A(L("U1", "U", "Stream a model's answer to a browser: protocol, partial structures, cancel and reconnect.", 5, "thin", ["F1"],
    ["Server-sent events: chunked response of typed JSON frames ending with [DONE]; AI SDK's UI message stream has lifecycle (start, start-step, finish), text-start/delta/end, tool-input-start/delta/available, tool-output-available, approval request/response, error, abort",
     "Parse incrementally: buffer partial frames and partial JSON, key text parts by id, handle a retry that resets output since the last step boundary",
     "Cancel: client abort propagates to the model call and tool work; avoid paying for abandoned generations",
     "Reconnect: SSE supports last-event-id style resume; a durable run needs an offset-based stream the client can re-attach to (the AI SDK page does not document resumable streams)",
     "Proxies and buffering can break streaming; keep-alive and timeouts"],
    ["system-design:hi-c-sd-realtime-updates-n07-sse", "ml-system-design:msd-llm-platform-inference-service-streaming", "ml-system-design:msd-serving-architecture-sync-async-stream"],
    "SSE and inference-service streaming cards exist; the agent-specific message parts, partial-frame parsing and resume-after-disconnect are not covered.",
    "ml-system-design:genai.chat-assistant", "JD D4 polished experiences.", "aisdk-stream (read 2026-12-15)"))

A(L("U2", "U", "How should a chat UI show tool calls, long-running work and approvals?", 4, "missing", ["U1", "G4"],
    ["Render typed parts: text, reasoning, tool call (running, done, failed), approval request with the exact action and Approve/Deny, sources",
     "Show progress for slow work and collapse detail by default; let users open the evidence",
     "Approval UI must show target and effect; expiry and who may approve",
     "Show stop/interrupt; keep the transcript after refresh"],
    [],
    "No card on agent chat UI design.", "ai-eng:t09.defensive-ux", "", "aisdk-stream, aisdk-agents (2026-12-15)"))

A(L("U3", "U", "Generative UI: when should the agent return structured data that the client renders as components instead of text?", 3, "missing", ["U2", "F3"],
    ["Stream typed data parts (custom data-* types) the front end maps to components: charts for metrics, log tables, diff views",
     "Use when output is naturally tabular or visual (error rate over time) or needs interaction (confirm button)",
     "Validate the schema; fall back to text; do not render untrusted HTML or links"],
    [],
    "No card.", "ai-eng:t09.defensive-ux", "Low weight: UI craft, not Python.", "aisdk-stream; agent-slack (charts, log tables, PR diff views as separate Slack messages)"))

A(L("U4", "U", "Build the agent into Slack. What are the constraints and the design?", 5, "missing", ["U1", "G3", "D5"],
    ["Receive events over HTTP, verify the signing secret, answer within Slack's short ack window and do the work asynchronously (a durable workflow) while posting a working status",
     "Thread is the unit of context and of team scope (Vercel: one team per thread, cannot switch); thread messages from many people are context, not authority",
     "Identity: link Slack user to product user with OAuth (Sign in with Vercel); approvals only by the requester or an authorised team member; plans expire",
     "Format: concise, split long results, charts and tables as extra messages; no replies in externally shared channels; ignore edits that add a mention",
     "Interrupt with a stop command; sign-out command; rate limits"],
    [],
    "No card on chat-platform bots.", "ai-eng:t11.orchestration-pipelines-queue-workflow-engine-as", "JD D4 Slack.", "agent-slack (read 2026-12-15); wf (Chat SDK requestApproval)"))

A(L("U5", "U", "What changes when the same agent runs in a CLI?", 3, "missing", ["U1"],
    ["Interactive TTY versus non-interactive: streaming text, spinners, approval prompts versus flags and exit codes",
     "Machine-readable output (--json) because other agents and scripts call the CLI; Vercel CLI exposes logs, metrics, curl --trace and docs/kb search in JSON for coding agents",
     "Auth by device or token flow; secrets in the keychain",
     "Idempotent commands and clear errors"],
    [],
    "No card on CLI agent UX.", "ai-dev:t03.mcp-cli", "JD D4 CLI.", "obs, agent (2026-12-15)"))

A(L("U6", "U", "One agent, many surfaces. How do you structure it so dashboard, Slack and CLI stay consistent?", 5, "missing", ["U4", "G4", "D1"],
    ["One agent core with a session model and a durable run; thin adapters per surface translate events to messages, buttons or terminal output",
     "A shared permission and approval model; surface-specific capabilities (buttons, files) declared, not assumed",
     "Context sources differ per surface (dashboard page context, Slack thread, CLI working directory); make them explicit inputs",
     "Hand off between surfaces (Slack to a Code channel); one trace format"],
    [],
    "Nothing on multi-surface agent architecture; eve's 'channels' (HTTP, Slack, Discord, GitHub, Linear) are a reference design.", "ml-system-design:genai.chat-assistant", "JD About: 'a single agent that appears pervasively across surfaces'.", "JD About; blog-eve (2026-12-15)"))

# ---------------------------------------------------------------- Q
A(L("Q1", "Q", "What makes an AI interaction feel good, and how would you build one without a designer?", 5, "thin", ["U2"],
    ["Fast first feedback and visible progress; show the work that builds trust (what it looked at) without flooding the user",
     "Make the next action obvious: accept, edit, undo; reversible by default",
     "Expose uncertainty honestly and offer an easy way to correct the agent",
     "Collect feedback in the flow (accept/reject, thumbs, edits) and read implicit signals",
     "Defensive UX: assume it will be wrong sometimes and make errors cheap"],
    ["ai-eng:aie-defensive-ux-principles", "ai-eng:aie-defensive-ux-redesign", "ai-eng:aie-feedback-design-collect"],
    "Defensive UX and feedback cards cover error-tolerant design; nothing covers progress, evidence display or trust-building for an investigating agent.",
    "ai-eng:t09.defensive-ux", "JD R3 'strong product and UI sense'.", "JD R3"))

A(L("Q2", "Q", "When should the agent act on its own and when ask first?", 5, "covered", ["T7", "G4"],
    ["Risk tier by reversibility and blast radius; ask before irreversible or production-changing steps, act on reads",
     "Autonomy ramps with evidence: read-only, then suggest, then act inside limits; track acceptance rates to widen the boundary",
     "Too many prompts breed approval fatigue; fewer, better-targeted prompts",
     "Explain the plan in terms the user can check"],
    ["ai-eng:aie-hitl-approval-points", "ai-eng:aie-hitl-approval-fatigue", "ai-eng:aie-tool-side-effect-tiers"],
    "Three cards.", "—", "", "agent-perm (2026-12-15)"))

A(L("Q3", "Q", "How would you measure whether the agent is working?", 5, "thin", ["E3"],
    ["Outcome metrics: issue resolved, time to diagnosis, suggestions accepted, tickets resolved without a human, escalation rate",
     "Quality guardrails: wrong-answer rate, false-positive review comments, unsafe-action attempts, user corrections",
     "Efficiency: cost and latency per task; cost per success including failures",
     "Read quality and business metrics together; leading indicators from implicit feedback",
     "Segment by task type and customer; averages hide failing slices"],
    ["ai-eng:aie-quality-vs-business-metrics", "ai-eng:aie-feedback-explicit-implicit", "ai-eng:aie-feedback-signal-interpretation"],
    "Cards teach the framework; there are no worked metric sets for review, investigation or support agents.",
    "ai-eng:t08.quality-metrics-business-metrics", "", "inference; JD About 'resolves the majority'"))

A(L("Q4", "Q", "The agent gives a wrong or uncertain answer. What does the user see?", 4, "thin", ["Q1", "I9"],
    ["Say what it checked and what it could not; mark inference; never present a guess as fact",
     "Provide the evidence trail and a one-click way to challenge or redo with more data",
     "Make recovery cheap: undo, revert PR, re-run investigation with fresh data (Vercel has an 'Investigate again' button)",
     "Capture the correction as a labelled example"],
    ["ai-eng:aie-defensive-ux-redesign"],
    "Defensive UX card and a card on unreliable self-explanations exist; calibrated wording and challenge flows are not covered.",
    "ai-eng:t09.defensive-ux", "", "agent-inv (2026-12-15)"))

A(L("Q5", "Q", "You have 4 weeks and three surfaces. What would you build first for the unified agent?", 4, "missing", ["Q3", "U6"],
    ["Pick the surface where users already are and where the agent already has a verified win (alerts and PR reviews today)",
     "Unify the core (session, permissions, tools, trace) before more surfaces; one well-measured loop beats three shallow ones",
     "Define the metric that unlocks widening autonomy",
     "Cut scope with explicit non-goals; ship behind a flag to a few teams"],
    [],
    "A scoping and prioritisation answer for this product is not in any card (generic prioritisation lives in sr-craft).", "sr-craft:t03.prioritization-frameworks", "Product-sense round.", "inference"))

A(L("Q6", "Q", "Build a small feature in an hour or two while the interviewer watches, judged like a pull request. What do you cut and what must be polished?", 4, "missing", ["Q1", "U1"],
    ["Scope to fit the time and say what you cut and why; skip CRUD and auth boilerplate; keep one vertical slice working end to end",
     "Handle empty, loading and error states, because the reviewer judges the user experience",
     "State the data model and be able to explain it; keep changes small and consistent with the existing codebase",
     "Write one or two tests on the part most likely to break; leave a short note of next steps",
     "Language is an open question (JD says strong TypeScript, Python a good fit): ask in the exploratory chat"],
    [],
    "No card; the practical-coding round for an AI product is a build-and-defend format (CATALOG V2, A17), not an algorithm drill.", "narrative:round.formats", "JD D4 'without waiting for a designer'.", "CATALOG V2 (1 snippet report plus Sierra, Cursor first-hand posts at other companies)"))
