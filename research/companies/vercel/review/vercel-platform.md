# Review: unit `vercel-platform` (46 cards: company 13, platform 33)

Reviewer read every card in full and checked the Vercel claims against the live `.md` pages the cards cite (fetched 2026-12-15), the four competitor posts (Cursor, CodeRabbit, Greptile x2, Datadog, Resolve), and Sacra. Not re-reported (settled): Vertex 92% vs 91%, Datadog "validate or reject", revenue and headcount as third-party estimates.

Overall: the unit is unusually well sourced. Almost every number and mechanism matches its page, and the cards flag their own gaps honestly. Findings below are the exceptions.

## Counts

| Severity | Count |
|---|---|
| wrong | 2 |
| missing | 1 |
| unverified | 2 |
| weak | 6 |
| style | 1 |

## Checks run

- `plain_style.py` on all 46: ok. `phone_diagrams.py` on both folders: ok.
- Mermaid: 21 blocks in 21 of 46 cards (46%, bar is 30%). All 21 render (`_mermaid_svg` True).
- `trellis --domain vercel validate`: 0 errors, 2 warnings (no archived readings, link coverage; both pre-existing for this domain). `term_order.py vercel`: no `research/domains/vercel/terms.yaml`, so not applicable.
- No "上面", "本章", "见另一张卡" references. Every card ends with an 出处 fold with the date. All answers sit in 340 to 940 汉字 (the 300 to 1,200 range).
- Snippet in `vcl-dep-triggers-states`: ran it with a stubbed `httpx` and a real file. It runs, hashes the exact bytes (SHA-1 `5f1c1b...` for `<h1>hi</h1>\n`), posts to `/v2/files` with `x-vercel-digest`, then `/v13/deployments`. Matches the curl example on https://vercel.com/docs/deployments. Caveats under findings.
- Arithmetic re-derived with `python3 -c`: 300/9300 = 3.2%; 9.3/3.25 = 2.86; 700/305 = 2.30; 9300/305 = 30.5; Fluid example CPU 1.42e-6, memory 1.77e-4, ten-way CPU 1.42e-5; Bugbot 0.4 x 52% = 0.21 and 0.7 x 70% = 0.49; Greptile 5.13/1.44 = +256%; build 3 min x 4 vCPU x $0.0035 = $0.042; 6 events x 1M x $1.20 = $7.20; 1,200/16,000 = 7.5%. All correct.

## Coverage (work-list point to card)

| Leaf | Point | Card |
|---|---|---|
| B1 | push, shallow clone depth 10, container, CDN/compute, immutable URL | vcl-dep-pipeline (immutability stated in vcl-dep-rollback) |
| B1 | environments, READY then PROMOTED, ROLLING | vcl-dep-triggers-states |
| B1 | rollback is repointing, instant | vcl-dep-rollback |
| B1 | newer commits skip older queued builds, monorepo skip | vcl-dep-pipeline, vcl-dep-build-limits-cache |
| B1 | CLI, deploy hooks, REST SHA-1 | vcl-dep-triggers-states |
| B1 spoken answer | | vcl-dep-say-push-to-live |
| I2 | "what changed between two builds" | vcl-obs-regression-change (says plainly that no such command exists; lists the real comparison surfaces) |
| I5 | request logs, function metrics, external-API insights, error-code list | vcl-fn-errors-5xx, vcl-fn-say-500s (OOM form missing, see finding 3) |
| I6 | build container numbers, 45 min, cache 1 month 5 GB, depth 10 | vcl-dep-build-limits-cache, vcl-dep-build-failures, vcl-dep-say-build-fail |
| N2 | in-function concurrency | vcl-fn-fluid |
| N2 | Active CPU + memory billing, waitUntil | vcl-fn-fluid |
| N2 | process-level isolation, error isolation | vcl-fn-fluid, vcl-fn-isolation-compare |
| N2 | 300/800/1800 s, Workflows | vcl-fn-fluid, vcl-fn-limits-regions, vcl-fn-background-choice |
| N2 | 2025-04-23, bytecode cache prod only, zone then region failover, Enterprise multi-region | vcl-fn-fluid |
| N2 spoken answer | | vcl-fn-say-fluid |
| S2 | side channels, mitigations, "no platform eliminates them" | vcl-fn-isolation-compare |
| B2 | scopes, redeploy needed | vcl-dep-env-vars |
| B2 | build vs runtime, NEXT_PUBLIC_ inlined | vcl-dep-env-vars |
| B2 | 32+ char redaction, not a boundary | vcl-dep-env-vars, vcl-dep-build-failures |
| B2 | agent reads vars, must not repeat values | vcl-dep-env-vars (also flags the FAQ vs permissions-page mismatch; I confirmed it: https://vercel.com/kb/guide/vercel-agent says approval before reading env vars, https://vercel.com/docs/agent/chat/permissions says auto-approved) |
| I3 | 5-minute error anomaly, 4 sigma usage anomaly, severity, noise control | vcl-obs-alert-baselines |
| I9 | streaming, blameless, report structure | vcl-obs-investigation-report |
| N4 | A / CNAME / ALIAS / TXT / CAA / no IPv6, TTL, cert dependence | vcl-dep-dns-domain, vcl-dep-tls-domain-faults |
| N5 | framework-defined infrastructure | vcl-dep-framework-defined |
| O4 | zero markup, BYOK, 402, OIDC, attempt logs | vcl-gw-overview, vcl-gw-budgets-byok, vcl-gw-fallback-logs |
| V6 | data sources, plan gating | vcl-obs-data-retention |
| V6 | CLI JSON commands, docs/kb search, Observability MCP | vcl-obs-cli-agent |
| V6 | event accounting | vcl-obs-data-retention |
| V6 | retention and rate limits not found | vcl-obs-data-retention (retention found; programmatic rate limit honestly "not on the pages") |
| B3 | cache key, monorepo, queueing not failure | vcl-dep-build-limits-cache |
| D8 | workflow vs queue vs cron vs function | vcl-fn-background-choice |
| I10 | security anomaly signals, Priority firewall alerts | vcl-obs-security-anomaly, vcl-obs-alert-baselines |
| I8 | slow route, Slack example | vcl-fn-slow-route |
| U5 | --json CLI for agents | vcl-obs-cli-agent |
| company.* | business, positioning, competitors, news | vcl-biz-*, vcl-co-map, vcl-pos-*, vcl-comp-*, vcl-news-* |

No point is missing. Spoken-answer cards exist for B1, N2, I5, I6, I2/I8, D8-adjacent topics and competitors.

## Findings

Format: card id | severity | what is wrong | what it should say, with source.

1. vcl-fn-limits-regions | wrong | Table row "区域数": "Pro 最多 3 个". | Pro is 5 regions, Enterprise all regions, Hobby single. https://vercel.com/docs/functions/configuring-functions/region ("Limits" table). Note the same card's Hobby and Enterprise cells are right.
2. vcl-obs-runtime-logs | wrong | Log Drains paragraph says drains are Pro and Enterprise and lists "审计日志可到 Splunk、Datadog、Panther" in the same sentence. | Drains are Pro and Enterprise, but Audit Log Drains (the Splunk, Datadog, Panther destinations) are Enterprise only. https://vercel.com/docs/drains ("Drains are available to all users on the Pro and Enterprise plans. Audit Log Drains are available only on Enterprise").
3. vcl-fn-errors-5xx (also vcl-fn-say-500s, which has no OOM branch) | missing | The card says the log shape of a function out-of-memory "这几页没写", and its 出处 fold repeats "已从卡片里去掉". The page exists: https://vercel.com/docs/functions/configuring-functions/memory ("Detecting OOM failures"). | Add: on OOM the runtime stops the function and the request returns a 5xx; confirm by filtering Runtime Logs by route and looking for memory limit errors; Observability > Functions > route > Advanced metrics shows Memory Usage; with Observability Plus query Peak Memory (P99) for Function Invocations; sustained 80 to 90% of the limit means risk; isolated crashes on low-traffic routes may not trigger error anomaly alerts. This is the I5 "out of memory" cause and the "memory counters" in the strong answer, and it is the only 5xx cause on that card with no signature.
4. vcl-dep-triggers-states | unverified | "文件按内容寻址，所以同样内容的文件只上传一次；摘要和实际字节不一致，创建部署会找不到文件。" | The deployments page says only "reference the upload by its SHA-1 digest" and "Hash the exact bytes you send, including any trailing newline". Dedup and the failure mode are not on the page; mark them as inference or cut. https://vercel.com/docs/deployments
5. vcl-gw-fallback-logs | unverified | Bullet 2 of the spoken answer: "只在可重试的错误上回退（5xx、超时、容量问题）；4xx ... 换模型也没用". Presented in the same block as Vercel's own behavior. | https://vercel.com/docs/ai-gateway/models-and-providers/model-fallbacks says only that `models` entries "react to execution failure"; it does not list which status codes trigger fallback. Say "design advice" for the 4xx rule and "Vercel does not document which statuses trigger it" for the product. Also the page documents Decision Fallbacks (a conditional entry for a successful but uncertain result, decision and extraction requests only), which the card never mentions; one line would head off the follow-up.
6. vcl-dep-say-build-fail and vcl-dep-say-push-to-live | weak | "构建容器 Pro 4 vCPU、8 GB（Elastic 到 30 vCPU、60 GB）". Reads as if Pro is fixed at 4/8. | Pro and Enterprise default to Elastic, which scales 4 to 30 vCPU and 8 to 60 GB; 4 vCPU / 8 GB is the Standard machine and the Elastic floor; Hobby is Basic 2 vCPU / 8 GB. vcl-dep-build-limits-cache has it right; the two spoken cards should use its wording. https://vercel.com/docs/builds/managing-builds
7. vcl-obs-cli-agent | weak | "运行时日志有消息但不带状态码和时长". | True of the CLI's two record types (request records carry status, no message: https://vercel.com/docs/observability/debug-production-errors), but the dashboard runtime-log page lists `status` as a search field and "Status Code" in log details (https://vercel.com/docs/logs/runtime). Say "in `vercel logs requests` vs `vercel logs`" so an agent does not conclude runtime logs never carry a status.
8. vcl-fn-fluid | weak | Teaches "multiple invocations share one instance" and an example of ten requests in one instance, but never says how many concurrent requests one instance takes or whether it can be tuned. The obvious follow-up ("what stops one instance taking a thousand requests?") has no answer. | Either state what the pages say (nothing found: https://vercel.com/docs/fluid-compute only says existing idle resources are used before scaling out) and mark it "未公开", or add the file-descriptor cap from vcl-fn-limits-regions as the one concrete shared limit.
9. vcl-dep-triggers-states (snippet) | weak | Runs, but is not a faithful deploy: `"file": path` sends the caller's path, while the page requires a path relative to the project root; `name` must be the project name; `open(path,"rb").read()` leaves the file open. | Use `Path(path).read_bytes()` and `"file": Path(path).name` (or a relative path), and note `name` is the project name.
10. Undefined terms on first use (vcl-fn-cdn-cache, vcl-fn-limits-regions, vcl-fn-slow-route, vcl-gw-overview) | weak | PPR (cdn-cache; never expanded to Partial Prerendering), TTFB, p75, Core Web Vitals, OIDC are used without a one-line gloss. A backend engineer will know OIDC and p75, probably not PPR or Core Web Vitals. | Add a gloss in parentheses on first use per the "self-contained" rule.
11. vcl-fn-limits-regions | weak | Cold-start paragraph omits the one cold-start figure the debug page gives: a function Vercel archives after inactivity adds at least 1 second to the next cold start. | https://vercel.com/docs/functions/debug-slow-functions step 5. Useful for the "first request slow" diagnosis.
12. vcl-biz-model, vcl-co-map | style | "Pro 页面写每月含 $20 的用量额度" and Sacra's "per-seat $20" are both given, correctly separated. The Pro page now describes "credit-based billing" and I could not find the literal "$20" in the fetched `.md`; the figure may live on the pricing page. | Cite the page that carries the $20 (https://vercel.com/pricing) or mark it "not re-confirmed on 2026-12-15".

## Checked and found correct (not findings)

Builds: depth 10, 45 min, cache 1 month and 5 GB, Elastic table, `--turbo`, Node 26/24/22, AL2023, `devDependencies` table including Yarn 1 and pnpm 10, SIGKILL and `VERCEL_BUILD_SYSTEM_REPORT`, `timeout 15m` exit 124, hang-after-success, cache-key factors and the branch cache rule, `VERCEL_FORCE_NO_BUILD_CACHE`. Rollback: Hobby previous-only, auto-assign off, `vercel promote`, 409 and 3-minute stale rule, `rollbackInfo=true`, retention from creation date, ISR cache not purged. Environments: first deployment is production, 64 KB and 5 KB edge, 32-char redaction and the two always-redacted vars, `VERCEL_TARGET_ENV`. Domains: anycast A value, no IPv6, CAA rules, HTTP-01 vs DNS-01, serverHold vs clientHold and the 15-day rule, TTL 60 s. Functions: error codes 500/502/503/504 and their causes, 4.5 MB bodies, 250/500 MB, 1,024 descriptors, 2 GB/1 vCPU to 4 GB/2 vCPU, iad1 default, price table, 99.37% (Sept 2025 post). CDN: all six `x-vercel-cache` states and every reason in the table, ISR 30 s retry, 31-day eviction, 300 ms purge, valid status list. Observability: log limits 256/256 KB/1 MB, level table with `console.warn` becoming error in non-streaming functions, retention tables, Plus on by default from 2026-04-03, $1.20 per million events and the 6-event example, CLI defaults (100 records, 30 minutes), `requestId` window rule, retention error vs 402. Alerts: 5-minute vs 24-hour baseline, two-interval rule, 4 sigma, 24 h and 3 day activation, Medium and High only, Priority-only firewall alerts. AI Gateway: four budget scopes and the worked example, 402, BYOK not counted but still blocked, fallback to Vercel keys, OIDC priority and 1-hour token reuse, `modelAttempts`/`providerAttempts`, 32-day `vercel ai-gateway requests`. Sandbox: dedicated kernel, `sudo`, Docker/FUSE/VPN, side-channel wording quoted faithfully. Competitors: every mechanism and number in the Bugbot, CodeRabbit, Greptile (v3 table, $3-5 to $10-20 per run, model inversion about 10%), Datadog (12 tool calls, CrashLoopBackOff OOM to large payloads, hundreds of teams, "up to 95%") and Resolve (DAG to single agent to Investigator/Verifier/Communicator, "runbooks about 50 percent accurate", 2x on an internal benchmark, "accuracy means root cause identified") cards comes from that company's own post. Dates verified: Series F 2025-09-30, NuxtLabs 2025-07-08, Better Auth 2026-07-07, Agent Stack 06-20, eve 06-17, AI SDK 7 06-25, Workflow SDK 5 11-12, eve 1.0 11-17, Security Review 11-02, Ship recap 10-15, Agentic Infrastructure 04-09, Vercel Agent 07-21. The AI Gateway 16,000/1,200/14,800 hours figure is in https://vercel.com/blog/how-ai-gateway-runs-on-fluid-compute (the card calls it unread; I read it and it matches).

## Judged as an incident agent's knowledge

- Mechanism and limits per stage are right and carry units. Logs, Observability and CLI claims match what `vercel logs`, `vercel logs requests`, `vercel metrics`, `vercel alerts`, `vercel bisect`, `vercel httpstat`, `vercel inspect --json` actually expose; the boundary between request records (status, no message) and runtime logs (message) is taught correctly and is the most useful single fact for a log-reading agent.
- The weakest stage is function OOM (finding 3); DNS, cache, build, rollback, alerts and gateway are strong.
- Competitor cards keep vendor claims labelled as vendor claims and attach no mechanism to a company that did not publish it (the Vercel column says "公开资料里没有写" where true).

## Read first (strongest 5)

1. vcl-dep-rollback (pointer semantics, seven concrete traps, each sourced)
2. vcl-fn-cdn-cache (every status and reason mapped to a symptom)
3. vcl-obs-alert-baselines (the exact algorithm, a worked table, honest about what is interpretation)
4. vcl-gw-budgets-byok (overlapping budgets with a checked example and three counterintuitive points)
5. vcl-comp-datadog-resolve (mechanism per vendor, failure each design fixed, comparison table with the Vercel gap stated)

## Weakest 5 (fix first)

1. vcl-fn-limits-regions (Pro region count wrong)
2. vcl-fn-errors-5xx (OOM signature missing though the page exists)
3. vcl-obs-runtime-logs (audit-log drain plan wrong)
4. vcl-dep-triggers-states (unsourced dedup claim, snippet path and name)
5. vcl-gw-fallback-logs (generic retry rule presented beside Vercel behavior; Decision Fallbacks omitted)
