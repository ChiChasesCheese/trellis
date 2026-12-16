---
id: vcl-eve-say-what-is
node: stack.eve-skills
type: qa
step: 10
---
## Q
面试里被问"eve 是什么，它和 Vercel Agent 什么关系"，怎么答？

## A
**口述顺序：**
1. eve 是 Vercel 开源的 agent 框架：一个 agent 就是一个 `agent/` 目录，里面有 `instructions.md`、`tools/`（zod 输入，审批字段 `approval`：`always()`、`once()`、`auto()`、`never()`）、`skills/`（按描述匹配才加载）、`subagents/`、`channels/`（HTTP、Slack、Discord、Teams、GitHub、Linear 等）、`schedules/`（cron）、`connections/`（MCP 或 OpenAPI，模型看不到凭据）。
2. 运行时：每个会话是一个 workflow，有检查点，审批时挂起不占算力；每个 agent 一个沙箱，生产里是 Vercel Sandbox，和 harness 在不同的安全上下文；每个回合发 OpenTelemetry span，Vercel 上在 Agent Runs 页；`defineEval` 写评测，本地、部署或 CI 都能跑。
3. Vercel 说它是自己构建和运行 agent 的框架：公司内部有一百多个 agent 在生产环境，包括 Lead Agent、d0、Athena、客服 Vertex，另有一个 Slack 里的路由 agent 把任务分给对应的 agent。
4. 公开资料没有说 Vercel Agent 用 eve，我不会断言这一点。
5. 但岗位描述里的概念（skill、子 agent、多入口、审批、持久状态、沙箱）在 eve 里全有对应，所以我把它当参照设计来讨论。

**追问与一句话回答：**
- **eve 比 `ToolLoopAgent` 多了什么？** 持久会话、渠道、定时、审批、沙箱、评测一整套；单个 AI 功能用 `ToolLoopAgent` 更轻。
- **eve 的风险？** 不设 `approval` 时工具直接执行；批准只是同意，批准后的调用用发起请求的用户的身份运行；被中断的 step 可能重放，工具要幂等。
- **你会拿它做什么？** 用它的目录结构理解一个 agent 该有哪些部件，自己的设计里逐项对照。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/docs/frameworks/agents/eve；https://eve.dev/docs/human-in-the-loop（2026-12-15 读）

</details>
