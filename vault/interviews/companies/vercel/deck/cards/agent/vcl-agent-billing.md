---
id: vcl-agent-billing
node: agent.product
type: qa
step: 2
---
## Q
Vercel Agent 怎么计费？Chat 的免费额度怎么算？怎么估一次代码审查或调查的 Vercel 侧费用？

## A
**统一公式：** 按服务商的 token 价格原价（不加价），再加 **Vercel Token Rate：每百万 token $0.25**，输入、输出、缓存的 token 都计。Vercel Token Rate 涵盖的东西：把你的项目上下文（日志、部署、配置、运行时数据）接进来、自定义的模型路由和执行、处理与基础设施成本。

**各功能：**
- **Chat：** 测试期间每个团队成员每天 50 条免费消息（每个团队分开算，UTC 00:00 重置，Slack 里发的算在内）。批准一份计划**一定**产生费用，即使还有免费消息；只提出计划的那条消息也算一条消息，取消计划则不执行也不收费。
- **Code Review：** 没有免费额度；费用随改动复杂度和读的代码量变化。
- **Security Review：** 没有免费额度；每次 push 一次审查，所以成本跟 push 频率和改动量成正比；用 Agent 修复 finding 是另外的工作，同价另计。
- **Investigations：** 没有免费额度；费用随读取的日志和指标量变化。手动调查和重新调查也会产生费用。
- **Installation：** 不收 Agent 费，装上的产品照常计费。
- **Flag cleanup：** 没有免费额度，只有团队成员手动触发才跑；开始前团队必须是 Pro 或 Enterprise，Agent 计费或额度至少 $1，且 Owner 或 Billing 成员已启用 Agent，否则这次运行失败，也不会重试。
- 前提：Investigations 要 Observability Plus；用量在 Agent → Usage 查看，Owner 或 Billing 成员管理。

**算一笔账：** agent 每一步都重发全部历史，所以 token 总数是各步输入之和。设一次审查累计读写 2,000,000 个 token：Vercel 费 = 2 × $0.25 = $0.50，服务商的钱另算。设一个团队每天 30 次 push 开了 Security Review、每次平均 500,000 个 token：每天 30 × 0.5 × $0.25 = $3.75，一个月（30 天）约 $112.5，这只是 Vercel 侧，没算模型费。数字是举例，不是 Vercel 公布的用量。

**怎么控成本（官方列出的开关）：** 关掉控制台 Chat；关掉自动 Code Review；关掉 Security Review；关掉自动 Investigations；不手动发起 Flag cleanup。关掉之后手动功能仍可用并产生费用。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pricing；https://vercel.com/docs/agent/investigation；https://vercel.com/docs/agent/pr-review（2026-12-15 读）

</details>
