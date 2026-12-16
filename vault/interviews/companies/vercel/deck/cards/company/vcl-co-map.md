---
id: vcl-co-map
node: company
type: qa
step: 1
---
## Q
用一分钟讲清楚：Vercel 卖什么、靠什么赚钱、现在怎么给自己定位？哪些数字是 Vercel 自己公布的，哪些只是第三方估算？

## A
**Vercel 卖的是 web 应用和 agent 的托管与运行平台，按用量计费；自我定位"agentic infrastructure for every app and agent"；公布的只有融资，营收是第三方估算。**

**卖什么：** 早期部署前端（Next.js 的发起方）；现在是一整套：构建与部署、CDN、Functions（Fluid compute）、Observability、AI Gateway、Sandbox（Firecracker microVM）、Workflow，加开源的 Next.js、AI SDK、Workflow SDK、eve。2026 年在平台上做 Vercel Agent（代码审查、事故调查、安全审查、对话）。

**怎么赚钱：** 用量（Active CPU、预配内存、调用次数、带宽、构建 CPU 分钟、sandbox 创建次数等）加套餐。Pro 带每月 $20 用量额度（Vercel 的 Pro 页面；Sacra 说成每席位每月 $20）。Vercel Agent 是供应商 token 价不加价，再加每百万 token $0.25。

**定位：** 为编码 agent 提供部署目标，为发布 agent 提供运行平台，让基础设施被 agent 自动化。

| 数字 | 来源与性质 |
|---|---|
| Series F $3 亿，估值 $93 亿（2025-09-30，Accel 与 GIC 领投）；另有约 $3 亿员工与早期投资人回购 | Vercel 自己公布 |
| 累计融资约 $8.63 亿；2024-05 Series E 估值 $32.5 亿 | Sacra 估算，Vercel 读过的页面没写累计数 |
| 营收：2025 年底年化约 $3.05 亿，2026-11 年化约 $7 亿 | Sacra 估算；**Vercel 不公布营收** |
| 员工人数 | 没有可靠公开数字 |
| 客户 | Vercel 点名 OpenAI、PayPal、Ramp、Supreme、Rillet 等 |

```mermaid
flowchart TB
  A["开源框架"] --> B["托管平台"]
  B --> C["Agent 基础设施"]
  C --> D["Vercel Agent"]
```

**对 Agent 团队的意义：** 平台自己看得到构建、部署、请求、日志、指标，所以 Vercel 说它的 agent 有别人没有的"生产上下文"。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/about；https://vercel.com/blog/series-f；https://vercel.com/docs/plans/pro-plan；https://vercel.com/pricing；https://vercel.com/docs/agent/pricing；https://sacra.com/c/vercel/（2026-12-15 读）。Sacra 是第三方分析机构，页面注明其观点来自它相信可靠的来源，并不保证准确。

</details>
