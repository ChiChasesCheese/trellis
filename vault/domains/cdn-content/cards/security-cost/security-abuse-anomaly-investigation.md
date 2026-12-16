---
id: security-abuse-anomaly-investigation
node: security-cost.abuse
type: qa
---
## Q
Requests jump from 2,000 to 40,000 per second. What do you slice the traffic by to tell an attack from a launch?

## A
**Slice the traffic first, decide later.** Group the spike by each of these, and look for the one that is lopsided:

| Dimension | Lopsided means |
|---|---|
| Source network (IP, /24, ASN) | A few hosting-provider ASNs carry most of it: automation. Many residential and mobile ASNs: people or a residential-proxy botnet |
| User agent | One exact string, an empty value or a headless-browser string; or a realistic spread |
| Path and query | One expensive path, or random query strings (`?q=<random>`) that bypass the cache |
| Cache status | Miss ratio jumping to ~100% while the path set is small: cache-busting L7 flood |
| Status codes | 401/403 ratio up on a login path: credential stuffing; 429/503: you are already shedding |
| Method and rate per client | `POST /login` with 1–2 attempts per account from thousands of IPs; sequential IDs read at a steady pace: scraping |
| Rule hits | Which firewall or WAF rules already match; a spike in "bot" classification |

## Q zh
请求从每秒 2,000 跳到 40,000。按什么维度切流量，才能分清攻击和发布？

## A zh
**先切流量，后下结论。** 按下面每个维度分组，找偏得最厉害的那个：

| 维度 | 偏斜意味着 |
|---|---|
| 来源网络（IP、/24、ASN） | 少数几个机房 ASN 占大头：自动化。大量住宅和移动 ASN：真人，或住宅代理僵尸网络 |
| User-Agent | 同一个精确字符串、空值或无头浏览器字符串；或者分布正常 |
| 路径与查询 | 一个昂贵的路径，或者带随机查询串（`?q=<随机>`）绕开缓存 |
| 缓存状态 | 路径集合很小，miss 比例跳到约 100%：绕缓存的 L7 洪水 |
| 状态码 | 登录路径 401/403 比例上升：撞库；429/503：你已经在丢弃请求 |
| 方法与每客户端速率 | 成千上万个 IP 对 `POST /login`，每个账号只试 1–2 次；按顺序读 ID 且速率平稳：爬取 |
| 规则命中 | 哪些防火墙或 WAF 规则已经命中；"bot"分类突增 |

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Alerts》（防火墙系统规则异常、自定义规则异常、Bot 流量异常、BotID 异常，仅优先项目；https://vercel.com/docs/alerts，2026-12-15 读）；Vercel 文档《FUNCTION_THROTTLED》（用防火墙和速率限制应对请求突增；https://vercel.com/docs/errors/FUNCTION_THROTTLED ，2026-12-15 读）；OWASP《Credential Stuffing Prevention Cheat Sheet》（owasp.org，2026-12-15 读）。算例中的 ASN 占比与匹配比例是教学用的假设值。

</details>
