# Unit `ai-eng-sandbox`: ai-eng t04 sandbox children

Nodes you own: every node whose id starts with `ai-eng:t04.agent-sandbox-execution-environment` (and only those).
Leaves to fill: 7. Points to teach: 14.

## S1 · W5 · thin · home `ai-eng:t04.agent-sandbox-execution-environment.threat-model`

**Interviewer question:** Why does an agent that runs generated code need a sandbox, and what exactly are you defending against?

**A strong answer contains (all points):**
- Threats: generated or injected code reading secrets, calling internal services, exfiltrating data, mining or fork-bombing, escaping to the host, or touching another tenant
- Two layers, both required: file isolation (else a compromised agent escapes and then reaches the network) and network isolation (else it sends your SSH key out)
- Approval prompts alone fail through approval fatigue; a boundary where in-bounds actions run freely and out-of-bounds ones are asked about works better
- Multi-tenant platform adds a third threat the single-user cards do not cover: one customer's code attacking another's, and noisy-neighbour abuse

**Points no card teaches yet (write these):**
- *absent*: Multi-tenant platform adds a third threat the single-user cards do not cover: one customer's code attacking another's, and noisy-neighbour abuse

**Existing cards to read first (do not duplicate):** `ai-eng:aie-agent-sandbox-two-isolations` `ai-dev:aid-sandbox-permissions` `system-design:hi-pt-coding-contest-platform-4-sandbox` `low-level-design:lcp-tool-call-agent-reflection-untrusted-safeguards` `bagu:bagu-safety-sandbox-1-injection-permission-sandbox`

**Known problems in cited cards (report, do not fix):** `system-design:hi-pt-coding-contest-platform-4-sandbox`: Three lines; names gVisor/Firecracker without mechanism. Useful only as a pointer.

**Requires:** T7 · **Evidence:** JD D2, B4; sbx-sec (2026-12-15)

## S2 · W5 · thin · home `ai-eng:t04.agent-sandbox-execution-environment.isolation`

**Interviewer question:** Container, gVisor, microVM: compare them as an isolation boundary for untrusted code, and say why Vercel Sandbox uses Firecracker.

**A strong answer contains (all points):**
- Container: namespaces (what a process sees) + cgroups (how much it uses) on the shared host kernel; one kernel bug is an escape, so not enough for hostile code
- gVisor: a user-space kernel intercepts syscalls, shrinking the host attack surface at a compatibility and performance cost
- MicroVM (Firecracker): each sandbox gets its own guest kernel on KVM with a minimal device model; the boundary is the hypervisor, boot is milliseconds, and the guest can run privileged workloads (Docker, FUSE, VPN) with sudo
- Remaining limit: tenants share physical hardware, so cache and timing side channels exist; Vercel says no multi-tenant platform eliminates them and mitigates with processor, kernel and hypervisor controls
- Trade-off to state: stronger isolation costs memory per sandbox (a kernel each) and density

**Points no card teaches yet (write these):**
- *mentioned*: Trade-off to state: stronger isolation costs memory per sandbox (a kernel each) and density

**Existing cards to read first (do not duplicate):** `k8s:k8s-namespaces-cgroups-notes` `k8s:k8s-sandbox-runtimeclass-exam` `k8s:k8s-isolation-layers-notes` `system-design:hi-pt-github-cicd-workflow-8-isolation` `system-design:hi-c-sd-leetcode-b01-sandbox-beyond-containers`

**Known problems in cited cards (report, do not fix):** `k8s:k8s-sandbox-runtimeclass-exam`: About Kubernetes RuntimeClass plumbing, not why Firecracker; teaches gVisor/Kata only as a table row.; `system-design:hi-sdx-arch-cold-start`: About Lambda cold start; says nothing about isolation strength.

**Requires:** S1 · **Evidence:** sbx-concepts, sbx-sec (read 2026-12-15)

## S3 · W5 · missing · home `ai-eng:t04.agent-sandbox-execution-environment.egress`

**Interviewer question:** How do you stop untrusted code in a sandbox from exfiltrating data over the network, and where does a domain allowlist fall short?

**A strong answer contains (all points):**
- Modes: allow-all, deny-all (no DNS either), user-defined allowlist; an empty allowlist behaves as deny-all; policies can change on a live session (install dependencies with internet, then lock down before running untrusted code)
- Domain rules read the SNI of the TLS handshake; plain HTTP cannot be filtered by domain; a client can send an allowed SNI with a different Host header (domain fronting), so prefer narrow single-purpose hostnames
- IP allow ranges bypass domain rules and any proxy logic; allowing ranges without domains leaves DNS open for exfiltration
- Stronger control: terminate TLS at a proxy for chosen domains so the request itself can be inspected, rewritten, forwarded to your own proxy or answered directly (403) with ordered, first-match rules
- k8s NetworkPolicy is IP-based and cannot express 'only api.github.com'

**Points no card teaches yet (write these):**
- *absent*: Modes: allow-all, deny-all (no DNS either), user-defined allowlist; an empty allowlist behaves as deny-all; policies can change on a live session (install dependencies with internet, then lock down before running untrusted code)
- *absent*: Domain rules read the SNI of the TLS handshake; plain HTTP cannot be filtered by domain; a client can send an allowed SNI with a different Host header (domain fronting), so prefer narrow single-purpose hostnames
- *absent*: IP allow ranges bypass domain rules and any proxy logic; allowing ranges without domains leaves DNS open for exfiltration
- *absent*: Stronger control: terminate TLS at a proxy for chosen domains so the request itself can be inspected, rewritten, forwarded to your own proxy or answered directly (403) with ordered, first-match rules
- *mentioned*: k8s NetworkPolicy is IP-based and cannot express 'only api.github.com'

**Existing cards to read first (do not duplicate):** `ai-eng:aie-agent-sandbox-two-isolations` `k8s:k8s-networkpolicy-notes`

**Known problems in cited cards (report, do not fix):** `k8s:k8s-networkpolicy-notes`: Shows ipBlock/pod/namespace selectors but never says it cannot express hostnames; point 5 is only inferable.; `ai-eng:aie-output-exfil-channels`: About rendering images as an exfiltration channel to a browser, not network egress from a sandbox; weak match for this leaf.

**Requires:** S2 · **Evidence:** sbx-fw (read 2026-12-15)

## S4 · W5 · thin · home `ai-eng:t04.agent-sandbox-execution-environment.credentials`

**Interviewer question:** The agent needs to call GitHub and the model API from inside the sandbox. How do you give it access without giving it the secret?

**A strong answer contains (all points):**
- Credential brokering: the egress proxy injects the Authorization header on matching requests, so the token never exists inside the sandbox and cannot be read or exfiltrated by the code
- Scope rules by domain, path, method and query so the injected credential works only for intended calls; end with a rule that rejects everything else
- Because the proxy terminates TLS, the sandbox needs the proxy's CA in its trust store (and containers inside it need it mounted too)
- Prefer short-lived, per-session, least-privilege tokens (Vercel OIDC tokens identify project and sandbox) and audit each use
- Same pattern in Anthropic's Claude Code sandbox: git credentials stay outside, a proxy validates the operation then attaches the real token

**Points no card teaches yet (write these):**
- *mentioned*: Scope rules by domain, path, method and query so the injected credential works only for intended calls; end with a rule that rejects everything else
- *absent*: Because the proxy terminates TLS, the sandbox needs the proxy's CA in its trust store (and containers inside it need it mounted too)

**Existing cards to read first (do not duplicate):** `ai-eng:aie-agent-sandbox-two-isolations` `ai-dev:aid-secrets-where` `low-level-design:lcp-tool-call-agent-reflection-untrusted-safeguards`

**Known problems in cited cards (report, do not fix):** `ai-dev:aid-secrets-where`: Teaches keeping secrets out of prompt/repo/log with env vars and deny rules, not injecting them at an egress proxy; supports only point 4.

**Requires:** S3 · **Evidence:** sbx-fw, sbx-sec (2026-12-15)

## S5 · W4 · thin · home `ai-eng:t04.agent-sandbox-execution-environment.limits`

**Interviewer question:** What limits and lifecycle controls does a sandbox service need so one run cannot hurt the fleet or the bill?

**A strong answer contains (all points):**
- Per-sandbox: vCPU and memory caps, disk quota, process count, wall-clock timeout (Vercel: default 5 minutes, extendable; max session 45 minutes on Hobby, 24 hours on Pro/Enterprise; max 8 vCPU on Pro, 32 on Enterprise, 2 GB per vCPU, 64 GB ephemeral disk)
- Per-tenant: concurrent sandboxes (10 Hobby, 10,000 Pro), and a creation-rate quota that ramps with sustained use (150 vCPU/min start, +500/min, cap 5,000) to absorb bursts without letting a new account flood the fleet
- Always stop sandboxes promptly; idle time still costs provisioned memory
- Billing by Active CPU (excludes time waiting for LLM or network) plus provisioned memory is the right model for agents, which mostly wait

**Points no card teaches yet (write these):**
- *absent*: Always stop sandboxes promptly; idle time still costs provisioned memory
- *absent*: Billing by Active CPU (excludes time waiting for LLM or network) plus provisioned memory is the right model for agents, which mostly wait

**Existing cards to read first (do not duplicate):** `k8s:k8s-multitenancy-notes` `system-design:hi-sdx-fu-job-scheduler-peak-and-fairness`

**Known problems in cited cards (report, do not fix):** `k8s:k8s-multitenancy-notes`: Kubernetes namespace/ResourceQuota view of tenancy; generic quota idea only, nothing about sandbox sessions, vCPU/memory/disk limits or lifecycle.

**Requires:** S2 · **Evidence:** sbx-price, sbx-concepts (read 2026-12-15)

## S6 · W4 · thin · home `ai-eng:t04.agent-sandbox-execution-environment.state`

**Interviewer question:** Sandbox state: ephemeral or persistent? How do snapshots and warm pools cut startup and setup time?

**A strong answer contains (all points):**
- Ephemeral: clean slate every run, nothing to leak; persistent (Vercel default): filesystem auto-snapshotted at stop and restored at resume; a sandbox spans many sessions
- Snapshots skip dependency installs (restoring is faster than creating); they expire (Vercel: 30 days after last use by default) and cost storage
- Cold start = boot VM + load runtime + load code; mitigate with pre-warmed pools, snapshots, small images
- Durable data belongs in a database or object store, not in the sandbox filesystem
- Different shapes: a one-shot code interpreter versus a multi-day coding workspace

**Points no card teaches yet (write these):**
- *absent*: Durable data belongs in a database or object store, not in the sandbox filesystem
- *absent*: Different shapes: a one-shot code interpreter versus a multi-day coding workspace

**Existing cards to read first (do not duplicate):** `system-design:hi-sdx-arch-cold-start` `k8s:k8s-volume-resize-snapshot-notes`

**Known problems in cited cards (report, do not fix):** `k8s:k8s-volume-resize-snapshot-notes`: Wrong topic: Kubernetes PVC VolumeSnapshot, not a microVM filesystem snapshot or sandbox persistence; do not rely on it.

**Requires:** S2 · **Evidence:** sbx-concepts, sbx-price (2026-12-15)

## S8 · W4 · thin · home `ai-eng:t04.agent-sandbox-execution-environment.code-vs-tools`

**Interviewer question:** When should the agent write and run code instead of calling tools, for example analysing a big dataset?

**A strong answer contains (all points):**
- Code lets the agent filter, join and aggregate outside its context window, so a million rows never become tokens
- Results returned to the model are the small answer, which is also cheaper and less injection-prone than pasting data
- Needs a sandbox with data access, resource limits and no unnecessary egress
- Anthropic's code-execution-with-MCP example: tool definitions cut from about 150k to about 2k tokens by exposing tools as a file tree the agent reads on demand
- Vercel documents a large-scale analysis guide using Sandbox plus MCP for the same reason

**Points no card teaches yet (write these):**
- *mentioned*: Needs a sandbox with data access, resource limits and no unnecessary egress

**Existing cards to read first (do not duplicate):** `ai-eng:aie-mcp-token-bloat`

**Requires:** S4, C2 · **Evidence:** sbx page links the guide (2026-12-15)

