---
id: vcl-obs-data-retention
node: platform.observability
type: qa
step: 1
---
## Q
Vercel Observability 里有哪些数据？各计划的保留期是多少，Observability Plus 加了什么？一个请求会产生几个事件，怎么算钱？

## A
**有哪些数据（团队级和项目级视图）：** Vercel Functions、External APIs、CDN Requests、Middleware、Fast Data Transfer、Image Optimization、ISR、Blob、AI Gateway、Queues、External Rewrites、Microfrontends、AI Traffic；Build Diagnostics 只在项目级；MCP 观测（监控你部署在 Vercel 上的 MCP 服务器，公开 beta，不要求 Plus）也只在项目级；另有 Workflows 和自定义指标。

**保留期（要分清两张表）：**

| 数据 | Hobby | Pro | Enterprise | 加 Observability Plus |
|---|---|---|---|---|
| 运行时日志 | 1 小时 | 1 天 | 3 天 | 30 天（一次最多选 14 天的窗口） |
| Observability 指标与 Build Diagnostics | 12 小时 | 1 天 | 3 天 | 30 天 |

2026-04-03 及以后创建或升级为 Pro 的团队默认开启 Observability Plus；更早的 Pro 和 Enterprise 要自己开。

**Plus 加了什么：** 查询（Query）和笔记本；函数延迟（p75）及按路径或路由拆分；External APIs 按错误率、p75 排序和过滤，以及每个主机名的延迟、请求、端点；CDN 请求和 Fast Data Transfer 的完整按路径数据；ISR 的时长与再验证数据；全部指标的 `vercel metrics` 查询；内置异常告警。计费是每百万事件 $1.20。

**事件计数：** 事件按团队统计，跨所有项目累加。一个请求会产生一到多个事件：
- 命中缓存的请求：1 个 CDN 事件。
- 静态资源：1 个 CDN 事件。
- 一次经过中间件和函数、调用 2 次外部 API、再调 1 次 AI Gateway 的请求：1 + 1 + 1 + 2 + 1 = 6 个事件。
- 算例：100 万个这样的请求是 600 万个事件，约 $7.20。

**对 agent 的含义：**
1. **保留期决定能不能调查：** Pro 不带 Plus 时只有 1 天，事故发生后超过一天才开始查，运行时日志已经没有。窗口超出保留期时，`vercel logs` 报保留期错误，`vercel logs requests` 返回 402 并列出所需权益。agent 必须说"这段时间没有数据"，不能用别的时间段推测。
2. **读得越多越贵：** 调查按它读取的日志和指标量计费，所以应该先聚合，再按路由和部署缩小，而不是拉全部日志。
3. **没有找到的内容：** 这几页没有写通过 API 读取的速率限制；日志下载与速率限制要问产品。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/observability；https://vercel.com/docs/observability/observability-plus；https://vercel.com/docs/logs/runtime；https://vercel.com/docs/observability/debug-production-errors；https://vercel.com/docs/observability/mcp（2026-12-15 读）

</details>
