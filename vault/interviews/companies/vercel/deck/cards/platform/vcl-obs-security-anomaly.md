---
id: vcl-obs-security-anomaly
node: platform.observability
type: qa
step: 7
---
## Q
一次安全异常调查应该看哪些信号？Vercel 有哪些对应的告警和数据，agent 采取措施时要守什么边界？

## A
**从 Firewall 告警、用量异常和日志找流量集中在哪个维度，判断机器人还是人；限流和封禁改变生产行为，所以 agent 只做只读分析，给规则建议和预估影响，执行要计划加批准。**

**信号入口：**
- **Firewall 异常告警（Priority 项目）：** 系统规则命中突增、自定义规则命中突增、机器人流量突增、BotID 检查突增；也出现在项目 Firewall 标签里。
- **Firewall 活动：** WAF 规则拒绝请求时返回 `403` 或挑战页；状态码分不清是应用还是防火墙，要看 Firewall 活动里该请求有没有被处理。
- **用量异常：** 函数调用、CDN 请求、Fast Data Transfer 的 15 分钟突增，超过 24 小时和 7 天均值各 4 个标准差；DDoS、爬虫、凭据填充先在这里出现。
- **AI Traffic 视图：** Observability 数据源里有，口径没展开。
- **运行时日志：** 按路径、方法、状态码（如登录接口大量 401 或 403）、`host` 过滤。
- **Security Review：** 另一条线，每次推送扫改动里的代码漏洞，不是运行时流量调查。

**要问：**
1. 流量按什么维度集中：IP、ASN、User-Agent、路径？分散低频更像分布式爬取，集中高频像单点攻击。
2. 机器人还是人，是不是产品发布和营销带来的正常流量？
3. 登录失败是否升高、是否集中在少数账号（凭据填充），成功登录是否突然来自陌生地理位置？
4. 被拦的是哪条规则、命中数是否随时间变？有没有误伤真实用户？

**边界：** Vercel Agent 改资源要先给计划，人批准后用限定范围的短期令牌执行；没人确认不能封 IP 段。agent 输出建议规则和预估影响（命中多少请求、其中多少看起来是真人）。

**限制：** 告警只对 Priority 项目有效，且依赖 Observability Plus 内置监视器；没开的团队，agent 看到的是 5xx 异常而不是攻击信号。WAF 规则语法、速率限制配置没展开。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/alerts；https://vercel.com/docs/domains/troubleshooting；https://vercel.com/docs/observability；https://vercel.com/blog/vercel-security-review；https://vercel.com/docs/agent/chat/permissions（2026-12-15 读）

</details>
