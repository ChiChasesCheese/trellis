---
id: vcl-biz-model
node: company.business
type: qa
step: 1
---
## Q
Vercel 的商业模式具体是什么？各产品怎么计费，客户有哪些，Vercel 自己公布了哪些规模数字？

## A
**套餐加用量：Hobby 免费、Pro $20 每月（含 $20 用量额度）、Enterprise，超出按资源用量计；开源框架拉来开发者，部署时平台赚钱。**

| 产品 | 计费项 | 数字（Vercel 文档） |
|---|---|---|
| Functions（Fluid） | Active CPU、预配内存、调用 | iad1：$0.128 每 CPU 小时、$0.0106 每 GB 小时；调用 $0.60 每百万次 |
| 构建 | CPU 分钟 | Basic $0.0035 每 CPU 分钟 |
| Sandbox | Active CPU、内存、创建、快照 | $0.128 每小时、$0.0212 每 GB 小时 |
| Observability Plus | 事件 | $1.20 每百万事件 |
| AI Gateway | 令牌 | 供应商标价，零加价 |
| Vercel Agent | 令牌 | 供应商价加每百万令牌 $0.25；对话每成员每天 50 条免费（beta） |
| Workflow | 事件、数据写入、数据保留 | 如每千事件 $0.02 |

**为什么用量计费合适：** 客户负载（尤其 agent）大部分时间在等外部服务，按实际忙的 CPU 时间和占用内存计价贴近真实成本；Fluid 和 Sandbox 的 Active CPU 都是这个模型。

**生态飞轮：** 开源框架（Next.js、AI SDK、Nuxt、Workflow SDK、eve）降低门槛。Series F 博文：过去 12 个月 Next.js 下载超 5 亿次，超过 2016 到 2024 年总和；AI SDK 周下载超 300 万（2025-09），到 2026-06 的 AI SDK 7 博文是每周超 1,600 万。Grok、Claude、Cursor 用 Next.js 做前端。

**客户（Vercel 点名）：** 招聘信息写 OpenAI、PayPal、Ramp、Supreme；案例页有 Rillet（用 eve 搭软件工厂，三个月发布速度翻三倍）、Mercor、Ora，Ship 2026 有 Adapta（一个集成服务 168 个模型）、SAP。

**Vercel 公布的规模（营销口径）：**
- 过去 12 个月开发者数量 3 倍，新项目翻倍，agent 触发的部署增长 28 倍（Ship 2026）。
- 2026-01 每天超 270 万次部署（Sandbox GA 博文）；2026-06 Agent Stack 博文说 Sandbox 背后是"十亿次预览部署和每天六百万次构建"。口径是部署与构建，别混用。
- 工作流超 40 亿步骤、7 亿次运行（Workflow SDK 5）。

**别说：** Vercel 没公布营收或员工数；提营收必须说明是 Sacra 的估算。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/plans/pro-plan；https://vercel.com/pricing；https://vercel.com/docs/functions/usage-and-pricing；https://vercel.com/docs/builds/managing-builds；https://vercel.com/docs/observability/observability-plus；https://vercel.com/docs/agent/pricing；https://vercel.com/docs/ai-gateway/pricing；https://vercel.com/blog/series-f；https://vercel.com/blog/vercel-ship-2026-recap；https://vercel.com/blog/vercel-sandbox-is-now-generally-available；https://vercel.com/blog/agent-stack；https://vercel.com/blog/workflow-sdk-5；https://vercel.com/blog/ai-sdk-7（2026-12-15 读）。Sandbox 价格见 https://vercel.com/docs/sandbox/pricing（同日读）。

</details>
