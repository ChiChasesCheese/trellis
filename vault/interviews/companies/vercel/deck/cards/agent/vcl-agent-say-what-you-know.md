---
id: vcl-agent-say-what-you-know
node: agent.product
type: qa
step: 5
---
## Q
面试里被问"你对 Vercel Agent 了解什么"，怎么答？

## A
**口述（6 点）：**
1. Pro 和 Enterprise 上的公开测试版，六项能力：Chat（控制台和 Slack）、Code Review、Security Review（push 触发，覆盖直接和强制推送到生产分支）、Investigations、Installation（分析仓库并开 PR 添加 Vercel 产品）、Flag cleanup（开删 flag 的 PR，从不合并）。
2. 用项目、部署、日志、指标、配置、用量、仓库的上下文；默认只读；用沙箱复现问题、验证生成的代码。
3. 权限是"计划即权限"：以自己的身份 `vercel-agent` 运行；读自动批准，改 Vercel 资源先出计划，批准后得到只覆盖这些任务的短期令牌；检查在平台里，不靠模型自觉。
4. 计费：服务商 token 原价加每百万 token $0.25；Investigations 要 Observability Plus 和 Agent 计费。
5. 岗位描述说团队在统一成一个 agent，跨控制台、CLI、Slack，具备多步推理、沙箱执行代码、采取真实动作；客服 agent 和对话式代码生成也在范围内。
6. 公开资料没有：模型、调查循环的工具和提示、评测方法、skill 怎么到达 agent、客服 agent 内部。当成要问的问题，不当事实。

**追问：**
- **怎么设计？** 先只读调查；要写时出计划，列目标、操作、范围、风险；批准只覆盖该计划；令牌短期，平台每次调用检查。
- **为什么 PR 不需批准？** Vercel 没写理由，规则是 PR 写操作无需计划批准，设计上只在用户要求修复或接受提议后才开。PR 可审查、可撤回是我的推理。
- **最大风险？** 读到内容里的恶意指令（构建日志里的 prompt injection），以及读基线本身能看到环境变量。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent；https://vercel.com/docs/agent/pricing；https://vercel.com/blog/vercel-agent（2026-12-15 读）

</details>
