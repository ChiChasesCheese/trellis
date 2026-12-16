---
id: vcl-eve-tracing
node: stack.eve-skills
type: qa
step: 8
---
## Q
eve 的一次 agent 运行产生什么 trace？在 Vercel 上怎么查一周前的一个错误回答？

## A
**trace 内容：** 每个根回合开启一条 trace，是标准的 OpenTelemetry span 树。当前的 trace schema（v4）：

```mermaid
flowchart TD
  A["invoke_agent"] --> B["agent.step"]
  B --> C["chat 模型名"]
  B --> D["execute_tool 工具名"]
  D --> E["load-skill 调用"]
```

- 模型 span 带输入、输出、缓存 token 数；step span 在 AI Gateway 服务时带成本；工具 span 带参数、结果和错误类型。skill 加载也是一个 `execute_tool` span。
- 关联属性：`gen_ai.conversation.id`（整个会话及子会话）、`agent.run.id`（一次会话）、`gen_ai.tool.call.id`（一次工具调用，与审批 span 对应）。
- 注意：eve 发布文章里画的 span 名是 `ai.eve.turn`、`ai.streamText`、`ai.toolCall`；现在的指南用 `invoke_agent`、`agent.step`、`chat`、`execute_tool`。span 名随版本变化，面试时讲结构（回合 → 步 → 模型调用 / 工具调用），不要背名字。
- 内容策略：prompt、回答、工具参数是否被记录，由 trace 内容策略决定；`tracePolicy` 设上限，每个导出目的地的 `exportPolicy` 只能再收窄。

**怎么查：**
- 本地：`eve dev` 把 trace 写进 `.eve/traces/v1`，`eve traces list` 列出，`--verbose` 展开每个 span 的全部属性。
- 部署后：Observability → **Agent Runs**，按触发源（Slack、HTTP）和 token 用量看，点进一个 run 看每一步的耗时、输入输出、模型的 reasoning、每次工具调用的参数和结果。
- 终端：`vercel agent-runs list / inspect / trace`（`--json --max-field-length 0` 保留完整字段）；也能通过 Vercel MCP 让编辑器里的 agent 查。
- 导出：任何 OpenTelemetry 后端（Datadog、Langfuse、Braintrust 等）。
- 采样：`eve deploy` 新建项目时配 100% 采样，已有项目在设置里加采样规则才有 trace；采样路径限制会让 trace 出现缺口。

**调试方法：** 顺着 trace 走到**第一个**错误的步骤，而不是最后一个；然后写一个回归 eval 固定住这个失败。失败要保证被保留（这里是 100% 采样；生产里常见做法是尾部采样，失败全留），写入前先脱敏。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/kb/guide/trace-and-debug-eve-agent-runs；https://vercel.com/blog/introducing-eve（2026-12-15 读）

</details>
