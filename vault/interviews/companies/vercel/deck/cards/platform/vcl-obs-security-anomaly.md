---
id: vcl-obs-security-anomaly
node: platform.observability
type: qa
step: 7
---
## Q
一次安全异常调查应该看哪些信号？Vercel 有哪些对应的告警和数据，agent 采取措施时要守什么边界？

## A
**Vercel 提供的信号入口：**
- **Firewall 异常告警（Priority 项目）：** 系统规则命中流量突增、自定义规则命中流量突增、机器人流量突增、BotID 检查突增。它们也出现在项目 Firewall 标签里。
- **Firewall 活动：** 请求被 WAF 规则拒绝时返回 `403` 或挑战页；状态码本身分不清是应用还是防火墙，要去看 Firewall 活动里该请求是否被动作。
- **用量异常：** 函数调用、CDN 请求、Fast Data Transfer 的 15 分钟突增，超过 24 小时和 7 天均值各 4 个标准差；DDoS、爬虫、凭据填充都会先在这里出现。
- **AI Traffic 视图：** Observability 的数据源里有 AI Traffic，具体口径这几页没有展开。
- **运行时日志：** 可按路径、方法、状态码（如登录接口大量 401 或 403）、`host` 过滤。
- **Security Review：** 另一条线，是代码层面的漏洞扫描，每次推送检查改动，不是运行时流量调查。

**要问的问题：**
1. 流量按什么维度集中：IP、ASN、User-Agent、路径？分散的低频请求更像分布式爬取，集中的高频请求像单点攻击。
2. 是机器人还是人，是正常发布带来的流量吗（对照产品发布和营销时间）？
3. 登录失败是否升高、失败是否集中在少数账号（凭据填充），或成功登录是否突然来自陌生地理位置？
4. 被拦的是哪条规则、规则命中数是否随时间变化？
5. 拒绝的请求有没有误伤真实用户？

**行动与边界：** 限流、挑战、封禁规则都是改变生产行为的操作。Vercel Agent 的做法是改资源要先给计划、人批准后用限定范围的短期令牌执行；没有人确认，不能封禁 IP 段，也要避免误封真实用户。agent 先做只读分析，输出建议的规则和预估影响（命中多少请求、其中多少看起来是真人）。

**限制：** 这些告警只对 Priority 项目有效，且依赖 Observability Plus 的内置监视器；没有开启的团队，agent 看到的是 5xx 异常而不是攻击信号。具体的 WAF 规则语法、速率限制配置这几页没有展开。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/alerts；https://vercel.com/docs/domains/troubleshooting；https://vercel.com/docs/observability；https://vercel.com/blog/vercel-security-review；https://vercel.com/docs/agent/chat/permissions（2026-12-15 读）

</details>
