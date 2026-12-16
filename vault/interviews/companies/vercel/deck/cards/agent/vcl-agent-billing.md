---
id: vcl-agent-billing
node: agent.product
type: qa
step: 2
---
## Q
Vercel Agent 怎么计费？Chat 的免费额度怎么算？怎么估一次代码审查或调查的 Vercel 侧费用？

## A
**费用 = 服务商 token 原价（不加价）加 Vercel Token Rate 每百万 token $0.25，输入、输出、缓存 token 都计。** Token Rate 涵盖接入项目上下文（日志、部署、配置、运行时数据）、自定义模型路由和执行、处理与基础设施成本。

- **Chat：** 测试期间每团队成员每天 50 条免费（每团队分开算，UTC 00:00 重置，含 Slack 发的）。批准计划**一定**收费，即使还有免费消息；只提出计划的那条算一条消息；取消计划不执行也不收费。
- **Code Review：** 无免费额度；随改动复杂度和读的代码量变化。
- **Security Review：** 无免费额度；每次 push 一次审查，成本与 push 频率和改动量成正比；用 Agent 修复 finding 另计，同价。
- **Investigations：** 无免费额度；随读取的日志和指标量变化；手动调查和重新调查也收费。需要 Observability Plus。
- **Installation：** 不收 Agent 费，装上的产品照常计费。
- **Flag cleanup：** 无免费额度，仅团队成员手动触发；开始前团队须是 Pro 或 Enterprise，Agent 计费或额度至少 $1，且 Owner 或 Billing 成员已启用 Agent，否则本次失败且不重试。
- 用量在 Agent → Usage 查看，Owner 或 Billing 成员管理。

**算账：** agent 每步重发全部历史，所以 token 总数是各步输入之和。一次审查累计 2,000,000 token：Vercel 费 2 × $0.25 = $0.50，服务商费另算。团队每天 30 次 push 开 Security Review、每次平均 500,000 token：30 × 0.5 × $0.25 = $3.75 每天，30 天约 $112.5，仅 Vercel 侧。数字是举例，非 Vercel 公布的用量。

**控成本的官方开关：** 关控制台 Chat、自动 Code Review、Security Review、自动 Investigations，不手动发起 Flag cleanup。关掉后手动功能仍可用并收费。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pricing；https://vercel.com/docs/agent/investigation；https://vercel.com/docs/agent/pr-review（2026-12-15 读）

</details>
