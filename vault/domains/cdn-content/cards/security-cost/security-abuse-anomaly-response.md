---
id: security-abuse-anomaly-response
node: security-cost.abuse
type: qa
---
## Q
You decided a spike is an L7 flood. How do you write a block rule and roll it out without blocking real users?

## A
**Worked example.** 40,000 req/s against a 2,000 req/s baseline (20×). Group by ASN: three hosting ASNs = 87%. One user-agent string. The path is `/api/search` with random `q`, 99% cache misses. That is an L7 flood. A candidate rule "those three ASNs and `/api/search`" would match about 35,000 of the 40,000 req/s. A log-only rule only records live matches from now on, so it cannot replay last week. Instead run the rule's predicate as a query over last week's request logs (ASN in the set and path `/api/search`, outside the spike): if it would have matched 0.4% of normal requests, the false-positive risk is small; if 15%, the rule is too broad. Then deploy it log-only for a day and read the live match rate before enforcing.

**Act in steps, with a human approving each escalation.**
1. **Log-only**, then **challenge** (an interactive or JavaScript check) for uncertain traffic, and **deny** only for clear matches.
2. Every block rule gets an **expiry** and an owner; review what it caught after the spike.
3. Mind shared addresses: office and carrier-grade NAT put thousands of real users behind one IP.
4. Protect cost: cache the expensive path, cap concurrency, cap per-tenant usage.

A platform example: Vercel can raise anomaly alerts for firewall system rules, custom rules and bot traffic on priority projects.

## Q zh
你判断这次尖峰是 L7 洪水。怎样写封禁规则并上线，又不拦到真实用户？

## A zh
**算例。** 40,000 req/s 对比 2,000 req/s 的基线（20 倍）。按 ASN 分组：三个机房 ASN = 87%。单一 UA 字符串。路径是带随机 `q` 的 `/api/search`，99% miss。这是 L7 洪水。候选规则"这三个 ASN 且 `/api/search`"约匹配 40,000 中的 35,000 req/s。只记录（log-only）模式的规则只会记录从现在起的实时匹配，无法回放上周。所以要把规则的条件写成对上周请求日志的查询（ASN 属于该集合且路径为 `/api/search`，排除这次尖峰）：若只匹配 0.4% 的正常请求，误伤风险小；若匹配 15%，规则太宽。然后先以只记录模式上线一天，看实时匹配率，再正式执行。

**分步行动，每次升级由人批准。**
1. 先**只记录**，不确定的流量用**挑战**（交互式或 JavaScript 检查），只对明确匹配的**拒绝**。
2. 每条封禁规则都有**过期时间**和负责人；峰值过后复查它拦了什么。
3. 注意共享地址：办公室和运营商级 NAT 后面，一个 IP 背后可能是成千上万个真实用户。
4. 保护成本：缓存昂贵路径、限制并发、限制每个租户的用量。

平台示例：Vercel 可以对优先项目就防火墙系统规则、自定义规则和 bot 流量发出异常告警。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Alerts》（防火墙系统规则异常、自定义规则异常、Bot 流量异常、BotID 异常，仅优先项目；https://vercel.com/docs/alerts，2026-12-15 读）；Vercel 文档《FUNCTION_THROTTLED》（用防火墙和速率限制应对请求突增；https://vercel.com/docs/errors/FUNCTION_THROTTLED ，2026-12-15 读）；OWASP《Credential Stuffing Prevention Cheat Sheet》（owasp.org，2026-12-15 读）。算例中的 ASN 占比与匹配比例是教学用的假设值。

</details>
