---
id: security-abuse-anomaly-classify
node: security-cost.abuse
type: qa
---
## Q
A traffic spike is sliced by source, user agent, path and status. How do you classify it as DDoS, L7 flood, credential stuffing, scraping or a launch?

## A
| Pattern | Evidence | Action |
|---|---|---|
| Volumetric DDoS | Huge bandwidth, many sources, any path | Mostly upstream mitigation by the edge provider; keep origin shielded |
| L7 flood on an expensive endpoint | Few ASNs, one UA, random queries, ~100% misses | Rate-limit per client key; challenge; normalise or drop the random query parameters so cache hits return |
| Credential stuffing | Login POSTs, failure rate up, many accounts each tried once or twice | Per-ASN and fleet-level limits, breached-password checks, step-up verification; per-account lockout alone does not catch it and can lock out real users |
| Scraping | Sequential reads of catalogue pages at a steady, polite rate | Rate limits per client, bot challenge, cache the pages |
| Legitimate launch | Diverse UAs, mostly residential and mobile ASNs, 200s, sessions that browse and convert, timing matches the announcement | Scale or shed gracefully; cache; do not block |

## Q zh
流量尖峰已按来源、UA、路径、状态码切开。怎样把它判成 DDoS、L7 洪水、撞库、爬取还是正常发布？

## A zh
| 模式 | 证据 | 动作 |
|---|---|---|
| 流量型 DDoS | 带宽巨大、来源众多、路径任意 | 主要靠边缘供应商在上游缓解；保护好源站 |
| 针对昂贵端点的 L7 洪水 | 少量 ASN、单一 UA、随机查询、miss 约 100% | 按客户端键限速；挑战；规范化或丢弃随机查询参数，让缓存重新命中 |
| 撞库 | 登录 POST、失败率上升、很多账号各被试一两次 | 按 ASN 和机群级限制、泄露密码检查、升级验证；只按账号锁定抓不到，还会锁住真实用户 |
| 爬取 | 以平稳、礼貌的速率顺序读目录页 | 按客户端限速、bot 挑战、缓存这些页面 |
| 正常的发布流量 | UA 多样、多数是住宅和移动 ASN、返回 200、会话会浏览和转化、时间与发布公告吻合 | 扩容或平稳地丢弃；缓存；不要拦 |

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Alerts》（防火墙系统规则异常、自定义规则异常、Bot 流量异常、BotID 异常，仅优先项目；https://vercel.com/docs/alerts，2026-12-15 读）；Vercel 文档《FUNCTION_THROTTLED》（用防火墙和速率限制应对请求突增；https://vercel.com/docs/errors/FUNCTION_THROTTLED ，2026-12-15 读）；OWASP《Credential Stuffing Prevention Cheat Sheet》（owasp.org，2026-12-15 读）。算例中的 ASN 占比与匹配比例是教学用的假设值。

</details>
