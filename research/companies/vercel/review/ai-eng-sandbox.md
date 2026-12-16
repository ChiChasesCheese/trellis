# Review: unit `ai-eng-sandbox` (ai-eng t04 sandbox children)

Reviewer: independent, 2026-12-15. Cards reviewed: the 27 untracked `vault/domains/ai-eng/cards/t04/aie-sandbox-*.md` (the task said 25; there are 27 files, 7 leaves, 3 to 6 cards each).

Gates I ran (no repo edits): `trellis --domain ai-eng validate` (run with `--frozen`): 0 errors, no `not_self_contained` / `leans_on_source` warning on these cards. `plain_style.py` ok. `phone_diagrams.py` ok. All 15 mermaid blocks render (`_mermaid_svg` True); 15 of 27 cards (56%) carry a diagram, above the 30% bar. Answer length 460-760 汉字, inside 300-1200. Interview cards exist for all 7 leaves (all weight 4-5).

Sources re-read (2026-12-15): Vercel Sandbox docs (concepts, security, firewall, credentials, persistent-sandboxes, snapshots, pricing, lifecycle-webhooks), the two Vercel posts (network boundary 2026-08-11; $1M challenge 2026-10-14), the Vercel KB large-scale-analysis guide, `We removed 80% of our agent's tools`, `Making every harness durable`, Firecracker NSDI 2020 paper text plus repo `docs/design.md` and `SPECIFICATION.md`, gVisor security / platform / performance / FUSE / Docker pages, Anthropic's Claude Code sandboxing and code-execution-with-MCP posts. Not read: Linux man pages and Kubernetes NetworkPolicy docs in full (the card claims there are standard and I did not find them wrong; see findings).

Code and arithmetic re-run:
- Cost model: 1.05 / 4.09 / 1.0176 / 0.0142 all match the card; the 71.7x ratio is right; the four rows of the official pricing example table (0.0018, 0.0092, 0.1104, 0.8832) reproduce with the same function.
- Limits: 150/8 = 18.75 (doc says 18), (5000-150)/500 = 9.7. Correct.
- Density: 64 x 1024 / 133 = 492.75, card says 492. Arithmetic right (framing: see findings).
- Warm pool: 20 x 2 = 40, 20 x 0.125 = 2.5. `WarmPool` runs; with `sleep(0.2)`, size 2: acquires take 0, 0, 202 ms, exactly as the card says.
- DuckDB: the aggregate runs on a 1,000,000-row parquet (`uv run --with duckdb`), returns the region totals. Token estimate 1e6 x 20 = 2e7 = 100 windows of 200k. Correct.
- Facts match the sources: pricing and quotas table, concurrency, ramp, session limits, snapshot 30 days / retention 1-10 / $0.08, sandbox vs session, SNI / domain fronting / empty policy / subnets.allow DNS hole / wildcard rules / first match / final 403 rule, CA env vars and paths, curl 60 symptom, OIDC claims and `aud`, `defineSandboxProxy` defaults, 400 on missing ai-gateway allow, 1,285 reports / Trail of Bits 4 engineer-weeks / 20 findings / three recommendations, Firecracker 1.4M LOC / 270 syscalls / 120k KVM / 50k Rust / 96% / 24 syscalls + 30 ioctls / 150 per second / 20x and 10x overcommit / 5 MiB / 125 ms / 5 per core per second, Anthropic 150k to 2k tokens and approval fatigue and the two-layer quote, d0 17 tools (I counted 17 in the post's code block), 3.5x / 37% / 5 queries, KB guide tools with 500 rows (100 default) and 20,000 chars.

## Coverage table

| Leaf | Point | Card |
|---|---|---|
| S1 | threats list (secrets, internal services, exfil, mining, fork bomb, escape, other tenant) | threat-who-and-what (table) |
| S1 | two layers, both required | threat-who-and-what, threat-answer |
| S1 | approval fatigue; boundary beats prompts | threat-answer (one bullet; no teaching card, but sourced) |
| S1 | **absent:** multi-tenant, cross-tenant and noisy neighbour | threat-multitenant (cross-tenant taught well with two real cases; noisy neighbour only one table row, see finding) |
| S2 | container = namespaces + cgroups on shared kernel | iso-linux-primitives |
| S2 | gVisor user-space kernel, cost | iso-gvisor (compat claim wrong, see findings) |
| S2 | microVM, own kernel, KVM, ms boot, sudo Docker/FUSE/VPN | iso-kvm-firecracker, iso-compare |
| S2 | side channels, Vercel statement | iso-residual-risks |
| S2 | **mentioned:** memory and density trade-off | iso-compare (taught, but arithmetic framing weak) |
| S3 | **absent:** three modes, empty = deny-all, live change | egress-modes |
| S3 | **absent:** SNI, plain HTTP, domain fronting, narrow hostnames | egress-domain-holes |
| S3 | **absent:** IP ranges bypass, DNS open | egress-domain-holes |
| S3 | **absent:** TLS termination, forward / 403, first-match | egress-proxy-rules |
| S3 | **mentioned:** NetworkPolicy cannot express a hostname | egress-modes (last paragraph), egress-answer |
| S4 | brokering, token never inside | cred-brokering |
| S4 | **mentioned:** scope by domain/path/method/query, final reject | cred-scope-and-ca, egress-proxy-rules |
| S4 | **absent:** proxy CA in trust store and in containers | cred-scope-and-ca |
| S4 | short-lived, per session, OIDC, audit | cred-short-lived, cred-brokering |
| S4 | Claude Code same pattern | cred-brokering (checked against Anthropic post: matches) |
| S5 | per-sandbox caps and numbers | limits-layers |
| S5 | per-tenant concurrency and ramping rate | limits-layers |
| S5 | **absent:** stop promptly, idle costs memory | limits-billing-lifecycle |
| S5 | **absent:** Active CPU + provisioned memory | limits-billing-lifecycle |
| S6 | ephemeral vs persistent, auto snapshot | state-persistence |
| S6 | snapshots skip installs, expire, cost; cold start parts; warm pools | state-persistence, state-warm-pool |
| S6 | **absent:** durable data in DB / object store | state-persistence (last section) |
| S6 | **absent:** one-shot interpreter vs multi-day workspace | state-persistence (last paragraph), state-answer |
| S8 | code outside the context, small answer, injection | code-vs-tools |
| S8 | **mentioned:** sandbox needs data, limits, no egress | code-vs-tools |
| S8 | 150k to 2k tokens; Vercel guide | code-vs-tools-answer, code-vs-tools |

All points are covered; nothing is "missing". The findings below are about correctness and depth.

## Order check (backend engineer, no virtualization background)

Mostly follows. Path: threat (assets, then multi-tenant) -> Linux primitives (defines kernel and syscall, then namespace / cgroup / capability / seccomp) -> gVisor -> KVM and Firecracker -> comparison -> residual risk -> interview card. That is the right ladder; a reader arrives at the comparison table already knowing every column. Egress, credentials, limits, state also build on one another in skeleton order (modes -> SNI holes -> TLS termination -> brokering -> scope and CA -> identity). Gaps in self-containment are small and listed as weak findings (virtio, TAP, hypervisor, OIDC, page cache never glossed; forward pointers like "下一张卡讲").

## Findings

card id | severity | what is wrong | what it should say, with source

aie-sandbox-iso-gvisor | wrong | "依赖特权功能的程序（自己再跑容器、挂 FUSE、VPN 客户端）不能指望照常工作" overstates. gVisor documents FUSE support (in-sandbox `/dev/fuse` and external server) and a "Docker in gVisor" tutorial (Docker 27-29 supported with `--net-raw`, plus `--allow-packet-socket-write` for 28+, iptables must be off). The 出处 admits the compatibility list was not read. | Say compatibility is partial and moves with releases: Docker and FUSE work with extra flags and limits (gvisor.dev/docs/user_guide/fuse, /docs/tutorials/docker-in-gvisor); what a platform cannot get is a real kernel with real privilege (sudo, arbitrary kernel features) and full syscall coverage. Keep the stronger reason for microVM: boundary is hardware virtualization plus a tiny VMM, not a process-level Sentry.
aie-sandbox-iso-answer | wrong | Follow-up "gVisor 不是更轻吗，为什么不用？" answers "要在沙箱里跑 Docker、挂 FUSE、连 VPN...Sentry 未必支持". Same overstated premise; an interviewer who knows gVisor will push back. | Lead with the isolation argument (own kernel + hypervisor boundary; guest can be root with a full kernel) and the "arbitrary Linux, no syscall-coverage risk" argument; mention Docker/FUSE work in gVisor only with flags and limits.
aie-sandbox-threat-multitenant | wrong | Calls both cases "Vercel 2026 年公开悬赏里发现的两个真实漏洞". The device-mapper leak was found by a Vercel intern (Marcos Hernanz) in internal assessment, not by the public bounty (blog: "Not every finding came from the outside"). The snapshot swap was a day-one bounty report. | "公开悬赏和内部评估里发现的两个真实漏洞". Source: vercel.com/blog/findings-from-the-1-million-dollar-vercel-sandbox-challenge.
aie-sandbox-threat-multitenant | unverified | "回收给新沙箱，没有清零": the blog says sandboxes could "read recycled disk blocks from previously deleted sandboxes", it never says zeroing was the missing step. The lesson is a reasonable inference, stated as fact. | Phrase as "块被回收后旧数据仍可读"; put "回收资源必须清零或加密擦除" as the card's own lesson, not as the post's diagnosis.
aie-sandbox-limits-layers | unverified | "进程数：挡 fork 炸弹（cgroup pids.max）" sits in a list headed by Vercel's limits; no Vercel page states a process limit (security page lists "strict CPU, memory, and disk limits" and timeouts). The same item is in limits-answer. | Mark process count as the general mechanism (cgroup `pids.max`, cgroups(7)) and keep it out of the Vercel-sourced list, or drop it.
aie-sandbox-state-answer | unverified | Follow-up "两个请求同时恢复同一个沙箱会怎样？文件系统快照不是为并发写设计的..." has no source. Vercel's persistence page describes resume creating a new session and `getOrCreate` / pinned-session behaviour, not this concurrency story. | Either read the persistence page's resume semantics and answer from them, or answer as design advice ("serialise per sandbox name") and say the platform behaviour was not checked.
aie-sandbox-iso-kvm-firecracker | unverified | "24 个系统调用 + 30 个 ioctl" is the 2020 paper's figure for the jailer's seccomp profile; the repo has changed since (devices such as balloon, vhost-user and VFIO passthrough now exist in `docs/design.md`). The card already attributes it to the paper, but the sentence reads as current. | "论文（2020）里是 24 个...；当前版本的列表以仓库 `resources/seccomp` 为准".
aie-sandbox-iso-compare | weak | Density arithmetic is right (64 GiB x 1024 / 133 = 492) but the framing is off. 128 MiB is the guest's total RAM in the spec's minimum config, not the isolation overhead; a container running the same app also needs that app's memory. The true extra per sandbox is guest kernel plus duplicated page cache plus the 5 MiB VMM. Also Vercel's smallest sandbox is 1 vCPU / 2 GB, so 492 is not the number for the product the card discusses, and no container baseline number is given ("多得多"). | Separate "VMM 5 MiB (spec)" from "guest kernel and page cache (tens of MiB, workload dependent)"; show Vercel-shaped arithmetic (64 GiB / 2 GiB = 32 sandboxes per host before overcommit, 10x overcommit per the paper -> up to ~320) next to the minimum-config figure; gVisor's performance page itself notes the guest OS "may lead to better performance but lower efficiency, since memory may be wasted or duplicated" (gvisor.dev/docs/architecture_guide/security/) and is a citable line.
aie-sandbox-iso-compare | weak | Row "一个内核漏洞的后果 / microVM: 只影响这一个客户机" is true only for a guest-kernel bug. The card set's own residual-risk card shows a host-kernel networking zero-day reachable from the guest. A reader who stops at the table learns the wrong thing. | "客户机内核漏洞：只影响这一个客户机；宿主内核或 KVM / VMM 漏洞：仍可能波及整台主机（见残余风险）".
aie-sandbox-limits-billing-lifecycle | weak | "忘了关的一个沙箱，一天约 $1，而同样的任务用 5 分钟就停只要约 $0.014，差约 70 倍" compares 24 h idle with 5 min at 100% CPU, and a forgotten sandbox is capped by the 5-minute default timeout (and 45 min / 24 h session maximum), so the scenario needs an extended timeout. Arithmetic is right, the message is inflated. | Use the idle rate: 2 GB x $0.0212 = $0.0424/hour; show that the exposure is bounded by `timeout` x memory rate, and that persistent snapshots make stopping cheap. Keep the official example table (e.g. 30 min, 4 vCPU, 8 GB, 10% CPU = $0.1104, memory 77% of it) which shows the same point honestly.
aie-sandbox-state-warm-pool | weak | `WarmPool` runs and behaves as stated, but `_boot_one` has no error path: if `boot()` raises, `self.booting` is never decremented, `_refill` stops refilling and the pool starves silently. No TTL for idle boxes either. The follow-up "怎么知道池放多少" does not mention failure. | Wrap the boot in try/finally (decrement `booting`, log, back off) and say why; one sentence on idle TTL (pay memory while idle). 25-line limit is fine.
aie-sandbox-threat-multitenant | weak | Noisy neighbour is taught as one table row ("靠每个沙箱的资源上限和每个租户的配额挡住"), which names no mechanism. Firecracker has per-device token-bucket rate limiters on network and block I/O (design.md, "I/O: Storage, Networking and Rate Limiting"), and the jailer uses cgroups for CPU and memory; these are the actual answers to "CPU, disk I/O, bandwidth". | Add the three resources and their enforcers: vCPU/memory in VM config and cgroup, disk and network via Firecracker rate limiters (ops/s and bytes/s buckets), per-tenant admission via quota (limits node).
aie-sandbox-egress-domain-holes | weak | SNI filtering is explained well, but the obvious follow-ups are missing: (1) TLS Encrypted Client Hello hides SNI, (2) UDP / QUIC (HTTP/3) and other non-TCP traffic: the post only says outbound TCP and DNS are redirected, the cards never say what happens to the rest. I could not confirm Vercel's behaviour. | One bullet each: ECH would blind a pure-SNI filter (so a design that depends on SNI needs a TLS-terminating or IP-level fallback); state that the docs read say nothing about UDP/QUIC and that deny-all is the safe mode if it matters.
aie-sandbox-egress-modes | weak | "NetworkPolicy ... 写不出 only api.github.com" is right for the core API, but NetworkPolicy also depends on the CNI plugin to be enforced at all, and some CNIs add FQDN rules (Cilium `toFQDNs`, Calico DNS policy). An interviewer from a Kubernetes shop will say so. | Qualify: "标准 NetworkPolicy 只有 IP、端口、标签；有的 CNI 扩展了 FQDN 规则，但那仍然是按 DNS 解析结果放 IP，看不到 TLS 里的 Host / 路径".
aie-sandbox-egress-proxy-rules | weak | The policy example is a hand-written dict and the card says it is "不是 SDK 调用", but the Vercel docs show the Python SDK (`from vercel.sandbox import NetworkPolicy, NetworkPolicyRule, NetworkPolicyTransform`, `NetworkPolicy.custom(allow={...})`, `NetworkPolicyRequestMatcher`, `NetworkPolicyMatcher.starts_with`). A card for a Python-coding learner should use the real calls. | Replace by the SDK form from /docs/sandbox/concepts/firewall (Direct responses and Matchers sections) and keep the "no final reject rule means requests reach the destination without credential" sentence.
aie-sandbox-iso-kvm-firecracker, aie-sandbox-iso-compare, aie-sandbox-cred-short-lived, aie-sandbox-egress-proxy-rules | weak | Terms used without a gloss: virtio (paravirtual device), TAP device, hypervisor (the task's own S2 point says "boundary is the hypervisor"; no card defines it), page cache, OIDC token / JWT / `aud`. A backend engineer will stall on at least virtio and hypervisor. | One-line glosses at first use, e.g. "hypervisor = 管理虚拟机、负责 VM exit 的那一层（这里是 KVM 加 VMM）".
aie-sandbox-iso-linux-primitives | weak | Strong mechanism card, but no concrete escape (e.g. a runc or kernel bug that broke out of a container) so "一个内核漏洞就是逃逸" stays abstract; also `unshare` example cannot be run on the reviewer's macOS (not run; commands are standard and match unshare(1)). | Add one dated real example (runc CVE-2019-5736 or Dirty Pipe) with its one-line mechanism; verify the `unshare` demo on a Linux box before keeping it.
aie-sandbox-limits-layers, aie-sandbox-egress-modes, aie-sandbox-egress-domain-holes, aie-sandbox-cred-brokering, aie-sandbox-limits-answer, aie-sandbox-iso-kvm-firecracker, aie-sandbox-threat-multitenant | style | Forward and cross pointers the bar forbids in spirit ("见另一张卡"): "下一张卡讲怎么读", "下面两张卡讲", "凭据节点会讲", "状态节点讲", "见多租户节点" (that node is `t11.multi-tenant-quota-budget-cost-attribution`, which comes later in skeleton order). | Replace each by the one line of content it points to, or drop it. The `t11` pointer should name the idea ("admission and fair queuing") not the node.
aie-sandbox-limits-layers, aie-sandbox-limits-billing-lifecycle, aie-sandbox-state-persistence, aie-sandbox-egress-modes, aie-sandbox-egress-domain-holes, aie-sandbox-egress-proxy-rules, aie-sandbox-cred-* | style | The ai-eng domain is a general domain; these cards are Vercel-product reference (plan tables, price per GB-hour, SDK field names, doc `last_updated` dates) with the generic mechanism as the minority. CARDS_TASK says a Vercel product may appear as one named example and its facts live in the `vercel` domain. The unit file asked for these numbers, so this is a structure question for Chi rather than a writer fault. | Keep the mechanism in ai-eng and phrase prices and quotas as "例：Vercel Sandbox（2026-12）"; or mirror the number tables as `vcl-` cards and leave ai-eng with the arithmetic and the reasoning.
aie-sandbox-iso-residual-risks | style | Section says the Vercel bounty results "正好各举一例" for three risks, but the third (hardware side channel) is from the security docs page, not the challenge; the dm-leak case (Vercel's own) is in another card. | "公开悬赏和官方安全页各举一例" or move side channels out of that list.
aie-sandbox-limits-billing-lifecycle, aie-sandbox-state-warm-pool, aie-sandbox-cred-answer | style | Source folds: billing cites the `expiring` event (`sandbox.session.expiring`, 1 min before timeout; I confirmed it in /docs/sandbox/lifecycle-webhooks) but does not list that page; warm-pool credits "Concepts 页" for "snapshot is faster" which is on the Snapshots page; cred-answer dates its sources "均 2026-12-15 前读". | Name the exact page and read date in each fold.

Counts: wrong 3, missing 0, unverified 5, weak 9 (one line covers 4 cards for undefined terms), style 4. (Totals by line above: 3 / 0 / 5 / 10 weak-lines / 4. Weak as I counted: iso-compare x2, billing, warm-pool, multitenant noisy neighbour, egress-domain-holes, egress-modes, proxy-rules, undefined terms, linux-primitives = 10 lines.)

## Read these first (strongest)

1. `aie-sandbox-egress-domain-holes`: every hole tied to the exact doc rule (no SNI, Host header, `subnets.allow` + literal IP, DNS exfil, `*` plus no-SNI traffic, one decider), with a sequence diagram.
2. `aie-sandbox-cred-scope-and-ca`: the CA story is complete and checkable: env vars, the two mount paths, the curl 60 symptom, container fix, why no-rule domains stay clean; everything matches the security page.
3. `aie-sandbox-iso-kvm-firecracker`: KVM, VMM, VM exit, then each Firecracker number tied to the paper or spec, and it states what Firecracker does not do (no traffic filtering).
4. `aie-sandbox-iso-residual-risks`: the best "do not say 'we use Firecracker so it is safe'" card; zero-day, trusting the guest, one decider, side channels, all traced to the two Vercel sources.
5. `aie-sandbox-egress-proxy-rules`: first-match rule order plus the "matchers never block" trap, which is the most interview-valuable fact in the unit.

## Fix these first (weakest)

1. `aie-sandbox-iso-gvisor` (and its echo in `iso-answer`): the compatibility claim is outdated or overstated and it carries the main argument against gVisor.
2. `aie-sandbox-iso-compare`: density arithmetic conflates guest RAM with isolation overhead and misses Vercel's 2 GB-per-vCPU reality; microVM row hides the host-kernel risk.
3. `aie-sandbox-limits-billing-lifecycle`: arithmetic right, "$1 a day vs 70x" framing misleading given the 5-minute default timeout.
4. `aie-sandbox-state-warm-pool`: reference code leaks the `booting` counter on a failed boot; no failure story in follow-ups.
5. `aie-sandbox-threat-multitenant`: wrong attribution of the device-mapper finding, unsourced "没有清零", and noisy neighbour (a unit point) has no mechanism.
