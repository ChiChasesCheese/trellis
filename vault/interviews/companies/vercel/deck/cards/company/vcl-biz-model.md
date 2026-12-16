---
id: vcl-biz-model
node: company.business
type: qa
step: 1
---
## Q
Vercel 的商业模式具体是什么？各产品怎么计费，客户有哪些，Vercel 自己公布了哪些规模数字？

## A
**两条收入线：** 套餐加用量。套餐有 Hobby（免费）、Pro、Enterprise；Pro 套餐 $20 每月，且含每月 $20 的用量额度（pricing 页与 Pro 套餐文档），超过按量计费。用量按资源计：

| 产品 | 计费项 | 数字（Vercel 文档） |
|---|---|---|
| Functions（Fluid） | Active CPU、预配内存、调用 | iad1：$0.128 每 CPU 小时、$0.0106 每 GB 小时；调用 $0.60 每百万次 |
| 构建 | CPU 分钟 | Basic $0.0035 每 CPU 分钟 |
| Sandbox | Active CPU、内存、创建、快照 | $0.128 每小时、$0.0212 每 GB 小时 |
| Observability Plus | 事件 | $1.20 每百万事件 |
| AI Gateway | 令牌 | 供应商标价，零加价 |
| Vercel Agent | 令牌 | 供应商价加每百万令牌 $0.25；对话每成员每天 50 条免费（beta） |
| Workflow | 事件、数据写入、数据保留 | 例如每千事件 $0.02 |

**为什么用量计费适合这个业务：** 客户的负载（尤其是 agent）大部分时间在等外部服务，按"实际忙的时间"计 CPU、按"占用的内存"计内存，让价格贴近真实成本；Vercel 自己的产品都靠这个模型：Fluid 的 Active CPU、Sandbox 的 Active CPU。

**生态飞轮：** 开源框架（Next.js、AI SDK、Nuxt、Workflow SDK、eve）降低使用门槛，用户部署时平台赚钱。Series F 博文写：过去 12 个月 Next.js 下载超过 5 亿次，超过 2016 到 2024 年的总和；AI SDK 周下载超过 300 万（2025 年 9 月），到 2026 年 6 月的 AI SDK 7 博文是每周超过 1,600 万次。Grok、Claude 和 Cursor 用 Next.js 做前端。

**客户（Vercel 点名的）：** 招聘信息写 OpenAI、PayPal、Ramp、Supreme；案例页有 Rillet（用 eve 搭软件工厂，三个月发布速度翻三倍）、Mercor、Ora 等，以及 Ship 2026 的 Adapta（一个集成服务 168 个模型）、SAP。PayPal 在名单上，可以放心提。

**Vercel 公布的规模（营销数字，口径是它自己的）：**
- 过去 12 个月 Vercel 上的开发者数量增长 3 倍，新项目数翻倍，由 agent 触发的部署增长 28 倍（Ship 2026 总结）。
- 2026 年 1 月：每天处理超过 270 万次部署（Sandbox GA 博文）；2026 年 6 月的 Agent Stack 博文说 Sandbox 背后是"十亿次预览部署和每天六百万次构建"。两个口径不同（部署与构建），别混用。
- 工作流：超过 40 亿步骤、7 亿次运行（Workflow SDK 5 博文）。

**不要说的话：** Vercel 没有公布营收或员工数；提到营收必须说明是 Sacra 的估算。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/plans/pro-plan；https://vercel.com/pricing；https://vercel.com/docs/functions/usage-and-pricing；https://vercel.com/docs/builds/managing-builds；https://vercel.com/docs/observability/observability-plus；https://vercel.com/docs/agent/pricing；https://vercel.com/docs/ai-gateway/pricing；https://vercel.com/blog/series-f；https://vercel.com/blog/vercel-ship-2026-recap；https://vercel.com/blog/vercel-sandbox-is-now-generally-available；https://vercel.com/blog/agent-stack；https://vercel.com/blog/workflow-sdk-5；https://vercel.com/blog/ai-sdk-7（2026-12-15 读）。Sandbox 价格见 https://vercel.com/docs/sandbox/pricing（同日读）。

</details>
