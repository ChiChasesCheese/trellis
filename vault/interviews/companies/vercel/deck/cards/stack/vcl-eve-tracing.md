---
id: vcl-eve-tracing
node: stack.eve-skills
type: qa
step: 8
---
## Q
eve 的一次 agent 运行产生什么 trace？在 Vercel 上怎么查一周前的一个错误回答？

## A
**每个根回合一条标准 OpenTelemetry span 树；排查时顺着 trace 走到第一个错误的步骤（不是最后一个），再写回归 eval 固定住失败。**

**内容（trace schema v4）：**

```mermaid
flowchart TD
  A["invoke_agent"] --> B["agent.step"]
  B --> C["chat 模型名"]
  B --> D["execute_tool 工具名"]
  D --> E["load-skill 调用"]
```

- 模型 span 带输入、输出、缓存 token 数；step span 在 AI Gateway 服务时带成本；工具 span 带参数、结果、错误类型；skill 加载也是 `execute_tool` span。
- 关联属性：`gen_ai.conversation.id`（整个会话及子会话）、`agent.run.id`（一次会话）、`gen_ai.tool.call.id`（一次工具调用，与审批 span 对应）。
- span 名随版本变（发布文章是 `ai.eve.turn`、`ai.streamText`、`ai.toolCall`，现行指南是 `invoke_agent`、`agent.step`、`chat`、`execute_tool`），面试讲结构（回合、步、模型调用或工具调用），别背名字。
- prompt、回答、工具参数是否记录由 trace 内容策略决定：`tracePolicy` 设上限，各导出目的地的 `exportPolicy` 只能再收窄。

**怎么查：**
- **本地：** `eve dev` 写入 `.eve/traces/v1`，`eve traces list`，`--verbose` 展开全部 span 属性。
- **部署后：** Observability → **Agent Runs**，按触发源（Slack、HTTP）和 token 用量筛，点进 run 看每步耗时、输入输出、reasoning、每次工具调用参数和结果。
- **终端：** `vercel agent-runs list / inspect / trace`（`--json --max-field-length 0` 保留完整字段）；也可经 Vercel MCP 让编辑器里的 agent 查。
- **导出：** 任何 OpenTelemetry 后端（Datadog、Langfuse、Braintrust 等）。
- **采样：** `eve deploy` 新建项目配 100% 采样；已有项目要在设置里加采样规则才有 trace，采样路径限制会让 trace 出现缺口。

失败要保证保留（这里 100% 采样；生产常见做法是尾部采样、失败全留），写入前先脱敏。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/kb/guide/trace-and-debug-eve-agent-runs；https://vercel.com/blog/introducing-eve（2026-12-15 读）

</details>
