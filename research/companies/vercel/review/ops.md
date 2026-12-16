# Review: unit `ops` (54 new cards)

Scope: the 54 untracked cards under sr-craft (18), test-release (6), cdn-content (12), ai-dev (16), system-design (2). Judged first as a senior on-call engineer (sr-craft t05, test-release build-failures, cdn-content runtimes/networking/abuse), then for ai-dev and the system-design pair.

Gate results I re-ran: all 54 files pass `plain_style.py`; `phone_diagrams.py` ok for the five domains; every mermaid block renders (`_mermaid_svg`); `term_order` sr-craft 0 and ai-dev 0; every Python block parses; `should_retry`, `Verification.label` and the Little's-law chain run and give the stated values; 20 of 54 cards (37%) carry a diagram. The `jq` pipeline in `src-ts-scope-and-changes` runs and prints the shape shown.

Numbers re-derived and correct: 950/100,000 = 0.95%, 2,300/100,000 = 2.3%; sqrt(1000 x 0.01 x 0.99) = 3.15, z = 9.5 and 3.2; 200 x 288 = 57,600, expected false alarms 288 / 1.4 / 1.8 per day; cost 0.30 USD, 45 USD/day, 1,350 USD/month; 238/6,100 = 3.90%, 55/18,400 = 0.30%; log2(24) -> 5, 1,000 -> 10; 12 x 80 = 960 ms; 89 ms and 326 ms; 900 KB at 5 Mbps = 1.47 s; Wilson intervals [76.4, 99.1], [88.8, 97.8], [91.0, 97.3]; RICE 160 / 200 / 66.7; 2M/86,400 = 23/s, x3 x 90 s = 6,250 builds, 25,000 vCPU, 50 TB; 3 attempts x 45 = 135 min; 20x = 40,000/2,000; prompt 3k+4k+15k+60k+8k = 90k.

Primary sources checked (fetched 2026-12-15): Vercel builds, troubleshoot-a-build, investigation, alerts, configure-alerts, ISR, instant-rollback pages; Vercel AGENTS.md eval blog; Let's Encrypt challenge-types; SRE book effective-troubleshooting. Vercel claims (45 min, depth=10, 5 GB / one month, 8 GB with 2 or 4 CPU, 32-char secret redaction, ISR 30 s retry, Medium+High auto-investigate, Critical agent-assessed, 4-sigma usage anomaly, 24 h / 3 day warm-up, 53/53/79/100 and 56%, 40 KB -> 8 KB) all match.

## Coverage (point -> card)

| Leaf | Point | Card |
|---|---|---|
| C4 | format, frontmatter limits | aid-skills-format |
| C4 | progressive disclosure (100 / 5,000 tokens) | aid-skills-format |
| C4 | description = routing signal | aid-skills-routing |
| C4 | skill vs tool vs MCP vs context file | aid-skills-routing, aid-skills-interview |
| C4 | scripts = supply-chain risk | aid-skills-routing |
| C5 | 53/53/79/100, theory, wording, costs, takeaway | aid-skills-vs-agentsmd, aid-skills-activation |
| I1 | scope, what changed | src-ts-scope-and-changes |
| I1 | hypotheses, cheapest discriminating query, falsify, confidence | src-ts-hypothesis-matrix |
| I1 | mitigate first | src-ts-interview, src-ir-next-steps |
| I1 | agent version (tools, ledger, budget, cited output) | src-ts-agent-investigator |
| I8 | latency split, cold start, region, payload, cache, CWV | src-ts-slow-route |
| I2 | align start with change timestamps, same-window per-deployment | src-trc-align-timeline |
| I2 | rule out traffic / dependency before code | src-trc-confounders (miscounted, see F3) |
| I2 | narrow between deployments | src-trc-bisect-deploys, src-trc-interview |
| I5 | causes, how to tell apart, 502/504 vs 500 | runtime-serverless-500-triage / -causes / -dependencies |
| I6 | phase, first error | tr-...-phases |
| I6 | common causes | tr-...-causes-install, -causes-build (see F2, F7) |
| I6 | reproduce, smallest fix, PR, no weakening | tr-...-autofix-loop |
| I6 | stop and hand over | tr-...-stop-rules |
| K1, K2, K4, K5 | dedupe/confidence; relevance budget and guidelines-as-context; fix-only-if-passes and limits; branch/PR, attribution fallback | aid-reviewer-dedupe-confidence; aid-review-context-budget/-assemble; aid-verify-fix-sandbox, aid-verify-limits; aid-pr-open-by-agent, aid-pr-attribution |
| I3 | severity decides who and which investigate | src-aq-severity-routing, src-aq-anomaly-design |
| I9 | lead with finding, known/inferred/unknown, ordered next steps | src-ir-structure, -claims-confidence, -next-steps |
| N4 | ACME depends on DNS; nameserver delegation vs records | net-domain-acme-issuance / -debug, dns-records (gaps F9) |
| N5 | rendering modes for an operator | runtime-rendering-modes-operator, -streaming-operator |
| Q5 | surface choice, shared core, autonomy metric, non-goals | src-pf-first-four-weeks, src-pf-autonomy-metric |
| Y12 | timeout, infra-only retry, user-visible errors | hi-pt-...-12 / -13 |
| I10 | abuse signals and actions | security-abuse-anomaly-classify / -investigation / -response |

No point is missing outright. The on-call method in sr-craft t05 is, as a whole, the strongest part: following it (shape, scope, change list, falsifying queries, same-window deployment split, 2x2 then bisect) would find a deploy- or config-caused spike quickly, and the failure scenes and queries are realistic.

## Findings

Format: card id | severity | what is wrong | what it should say, with source.

- F1 net-domain-acme-debug | wrong | Row "DNS 正确，HTTP-01 仍失败" lists "强制 HTTP→HTTPS 跳转抢在挑战路径之前应答" as a cause. Let's Encrypt's HTTP-01 follows redirects up to 10 deep (to http/https on ports 80/443) and does not validate the certificate on an HTTPS redirect (letsencrypt.org/docs/challenge-types, read 2026-12-15). A plain HTTP->HTTPS redirect does not break issuance. Real breakers: the redirect lands on a different host or path that does not serve the token, a 301 to a login or app route, a redirect to a non-80/443 port, a WAF or bot challenge answering the path. Rewrite the row to say that, and keep `curl -vL` (add `-L`) so the responder sees where it lands.
- F2 tr-triage-build-failures-causes-install, tr-triage-build-failures-phases | wrong | `EBADENGINE` and `ERR_PNPM_UNSUPPORTED_ENGINE` are shown as install-stage failure fingerprints. npm prints EBADENGINE as a warning and pnpm prints "Unsupported engine" as a warning unless `engine-strict=true` (npm and pnpm config docs); only Yarn 1 fails by default (`error The engine "node" is incompatible`). An on-call grep for `EBADENGINE` would blame a harmless warning. Say: it fails the install only with engine-strict or on Yarn 1; otherwise the real failure is later (syntax or API errors from the wrong Node), so compare the build's Node version with `engines`.
- F3 src-trc-confounders | wrong | The principle says "四类" (code, traffic mix, dependency, measurement) but the body lists five non-code items (traffic, dependency, cycle, data, measurement) and the intro omits cycle and data. Fix the opening to the five sources, or "代码之外五类".
- F4 runtime-serverless-500-causes (zh) | wrong | Answer opens "八类原因覆盖了几乎所有情况" but the card has four causes; the other four are on the dependencies card. Overclaims ("几乎所有") and breaks self-containment. Say "函数自身的四类（另有四类在外部依赖里）" or drop the sentence.
- F5 src-ir-structure | wrong | Template says "约 6,100 次请求受影响（占该路由 25%）". 6,100 is all requests that hit dpl_8f2 in the window (6,100/(18,400+6,100) = 24.9% of traffic); only 238 failed. A reader deciding on rollback would overstate impact 25x. Write "dpl_8f2 承接该路由 25% 流量，其中 238 次失败（3.9%）".
- F6 security-abuse-anomaly-response | wrong | "在只记录模式下对上周的流量跑一遍" is not possible: a log-only firewall rule only records live matches from now on. To estimate false positives on last week, run the rule's predicate as a query over last week's logs (or run log-only for a day and read the match rate). The 0.4% vs 15% decision logic is fine once the method is right.
- F7 src-ts-failure-shapes, tr-...-causes-build | weak | Row `heap out of memory`、退出码 137 merges two different deaths. A V8 heap limit hit aborts with SIGABRT (exit 134, message "Reached heap limit ... JavaScript heap out of memory"); 137 is the kernel or cgroup OOM killer (SIGKILL, no Node message). The distinction tells the responder whether to raise `--max-old-space-size` or the container size. Also "几乎总是内存" for 137 should be "最常见是内存".
- F8 src-ts-failure-shapes | weak | ECONNRESET next-step "你的 keep-alive 小于对方的空闲超时" is ambiguous. State the failing condition: the client reuses a pooled socket for longer than the server's idle timeout, so the first write hits a socket the server already closed; fix by making the client's idle timeout shorter than the server's.
- F9 net-domain-acme-issuance, net-domain-acme-debug | missing | The debug table never covers dns-01 failures (stale or duplicate `_acme-challenge` TXT, CNAME delegation chain broken), a broken DNSSEC chain (a classic CA-side validation failure), or that CAA is looked up by climbing to parent names (a CAA on the apex also governs subdomains; RFC 8659). These are the usual causes after a DNS provider change. Add three rows with `dig +dnssec` / `dig _acme-challenge.<name> TXT` checks.
- F10 net-domain-acme-debug | unverified | "验证可能走 IPv6": the card hedges correctly and the source fold says unconfirmed; I also could not find it on the fetched challenge-types page. State the mechanism once confirmed (dual-stack: CA tries AAAA; whether it falls back to A on connection failure is CA-specific). Until then keep "可能".
- F11 net-domain-dns-records | weak | `HTTPS` record listed with ALIAS/ANAME as "由它解析目标并用 A 记录应答". True for ALIAS/ANAME/CNAME flattening only. An HTTPS/SVCB AliasMode record (RFC 9460) is resolved by the client and does not replace A/AAAA at the apex. Split the row.
- F12 net-domain-dns-caching | weak | Text says compare authoritative server with public resolver, but none of the four `dig` lines queries an authoritative server. Add `dig +short NS example.com` then `dig @<ns> example.com A`, and `+norecurse` mention.
- F13 tr-triage-build-failures-stop-rules | weak | "重跑通过了就几乎肯定是偶发" will mislabel near-limit builds: OOM (137) and timeouts are non-deterministic and pass on rerun when the machine is a little less loaded or the cache is warm. Add: a rerun pass on a 137 or timeout is "borderline resource", record it and raise the ticket, not "偶发，不修". Also say whether the rerun uses the cache (cache pollution passes only without it).
- F14 tr-triage-build-failures-causes-install | missing | No fingerprint for npm `ERESOLVE` peer-dependency conflicts (`ERESOLVE unable to resolve dependency tree`), a very common install failure, yet the autofix card forbids `--legacy-peer-deps` without teaching what it works around. Add a row: fingerprint, fix (align versions, `overrides`), human decision, and why not auto.
- F15 tr-triage-build-failures-phases | style | "先判断是否确定性（后面两张卡）" is a cross-reference to other cards; the card's own rule bans it. State the test inline (rerun the same commit).
- F16 src-ir-next-steps | unverified | Rollback "1–3 分钟生效": the Instant Rollback page says it "happens instantaneously" (domains repointed). Use the doc's wording or drop the number. The SRE citation "Emergency Response" for "先缓解再找根因" is loose; the idea sits in Effective Troubleshooting (triage), where "What touched it last?" is confirmed; I could not find "stop the bleeding" there. Re-cite or remove.
- F17 src-ts-scope-and-changes | unverified | "真正的起点通常比通知早 5 到 10 分钟": derivable from one 5-minute window plus a second window for low-impact anomalies (alerts doc), but stated as a general fact. Say "例如一个 5 分钟窗口，影响小的再等第二个窗口，最多约 10 分钟".
- F18 runtime-rendering-modes-operator | unverified | "清除传播有延迟" (ISR) has no source in the fold; the ISR page supports 30 s retry and stale-while-revalidate only. Source it or cut.
- F19 src-pf-first-four-weeks | unverified | Orosz "ch16" reference cannot be checked; RICE page is cited but only the formula is used. Drop the chapter number or cite a page.
- F20 several general cards | style | Vercel-product facts sit inside general-domain cards (ai-dev aid-pr-open-by-agent / aid-pr-attribution "例子" with error codes `empty_diff`, `non_fast_forward`; src-aq-severity-routing, src-aq-anomaly-design thresholds; src-ts-agent-investigator "Vercel 的 Investigations 就是这个形状"; tr-... "一个具体平台的数字（Vercel）"). Task rule: Vercel facts live in the `vercel` domain, one named example at most. Keep one example line, move the code lists and thresholds to a vcl card or label them as one platform's numbers.
- F21 aid-verify-limits | weak | "对失败的测试用相同随机种子重跑 2 次" cannot expose flakiness that depends on the seed; say "先用同种子重跑，再换种子重跑，并在基线上跑同样的次数".
- F22 aid-pr-open-by-agent | weak | `git add -p` in the agent flow is interactive and will hang in a sandbox; use `git add <paths>` or `git add -A` after checking the diff.

Severity counts: wrong 6 (F1-F6), missing 2 (F9, F14), unverified 5 (F10, F16-F19), weak 7 (F7, F8, F11, F12, F13, F21, F22), style 2 (F15, F20); 22 findings.

## Read first (strongest 5)

1. src-ts-hypothesis-matrix: falsification table, query order by cost, ledger line format; every number consistent.
2. src-trc-align-timeline: effective-time table, same-window per-deployment SQL with correct 3.90% / 0.30%.
3. src-ts-scope-and-changes: five-dimension `jq` grouping that runs, start-vs-alert lag, change sources each with where to look.
4. src-aq-anomaly-design: multiple-comparison arithmetic checked end to end, matches the alerts doc.
5. aid-skills-vs-agentsmd: every figure and the working-theory caveat match the source blog.

## Fix first (weakest 5)

1. net-domain-acme-debug (F1, F9, F10): a wrong cause on the common path, and missing dns-01/DNSSEC/CAA climbing.
2. tr-triage-build-failures-causes-install (F2, F14): warning treated as failure, ERESOLVE missing.
3. runtime-serverless-500-causes (F4): miscount and overclaim in the opening line.
4. src-ir-structure (F5): impact figure wrong in the template Chi would copy.
5. security-abuse-anomaly-response (F6): proposes an impossible way to test a rule.
