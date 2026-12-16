---
id: vcl-eve-say-what-is
node: stack.eve-skills
type: qa
step: 10
---
## Q
面试里被问"eve 是什么，它和 Vercel Agent 什么关系"，怎么答？

## A
**eve 是 Vercel 开源的 agent 框架（一个 agent 就是一个目录）；公开资料没说 Vercel Agent 用 eve，我不断言，只把它当参照设计。**
1. **结构：** `agent/` 目录里有 `instructions.md`、`tools/`（zod 输入，审批字段 `approval`：`always()`、`once()`、`auto()`、`never()`）、`skills/`（按描述匹配才加载）、`subagents/`、`channels/`（HTTP、Slack、Discord、Teams、GitHub、Linear 等）、`schedules/`（cron）、`connections/`（MCP 或 OpenAPI，模型看不到凭据）。
2. **运行时：** 每会话一个带检查点的 workflow，审批时挂起不占算力；每 agent 一个沙箱（生产是 Vercel Sandbox，与 harness 在不同安全上下文）；每回合发 OpenTelemetry span，Vercel 上在 Agent Runs 页；`defineEval` 写评测，本地、部署或 CI 都能跑。
3. **Vercel 自用：** 称是自己构建和运行 agent 的框架，内部一百多个 agent 在生产（Lead Agent、d0、Athena、客服 Vertex），Slack 里有路由 agent 把任务分给对应 agent。
4. **对照：** 岗位描述的概念（skill、子 agent、多入口、审批、持久状态、沙箱）eve 里全有对应。

**追问：**
- **比 `ToolLoopAgent` 多什么？** 持久会话、渠道、定时、审批、沙箱、评测一整套；单个 AI 功能用 `ToolLoopAgent` 更轻。
- **eve 的风险？** 不设 `approval` 工具直接执行；批准只是同意，调用用发起请求的用户身份；被中断的 step 可能重放，工具要幂等。
- **你拿它做什么？** 用它的目录理解 agent 该有哪些部件，对照自己的设计逐项检查。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/docs/frameworks/agents/eve；https://eve.dev/docs/human-in-the-loop（2026-12-15 读）

</details>
