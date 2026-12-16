---
id: vcl-aisdk-loop-stop
node: stack.ai-sdk
type: qa
step: 1
---
## Q
AI SDK 的 agent 循环（loop）在什么情况下停？`ToolLoopAgent`、`generateText`、`streamText` 的默认步数一样吗？

## A
**循环有四种停法，默认步数各不相同：`generateText` 和 `streamText` 只跑一步，`ToolLoopAgent` 20 步；用结果里的 `stoppedBy` 才分得清"答完"和"被截断"。**

一个 step（步）= 一次模型调用加它触发的工具执行；`ToolLoopAgent` 管消息数组、循环和停止条件。

```mermaid
flowchart TD
  A["一次模型调用"] --> B{"返回<br/>tool call？"}
  B -- "否" --> S1["停：<br/>模型答完"]
  B -- "是" --> C{"工具有<br/>execute？"}
  C -- "否" --> S2["停：<br/>无 execute"]
  C -- "是" --> D{"需要审批？"}
  D -- "是" --> S3["停：<br/>等审批"]
  D -- "否" --> E["执行工具"]
  E --> F{"stopWhen<br/>命中？"}
  F -- "是" --> S4["停：<br/>条件命中"]
  F -- "否" --> A
```

图是简化：文档只列四个停止原因，没规定判断顺序。

**四种停法：** 模型自己答完（finish reason 不是 tool-calls）；被调用的 tool 没有 `execute`（结果由前端、队列、人提供）；tool call 需要审批；`stopWhen` 命中。

**`stopWhen`：**
- `ToolLoopAgent` 默认 `isStepCount(20)`，是防失控循环烧钱的保险丝；撞默认上限会在日志给 warning，显式写出 `stopWhen`（哪怕还是 20）就不报。
- 内置：`isStepCount(n)`、`hasToolCall(...names)`（任一被调用就停）、`isLoopFinished()`（取消上限，文档警告可能无限烧钱）。数组 = 任一满足就停。
- 自定义条件是函数，参数含所有已完成 steps，可按累计 token 和单价估成本，超预算（文档例 0.5 美元）就停。20 步是安全阀不是预算，钱、token、时间要自己写条件。

**默认差异：** `generateText` 和 `streamText` 默认一步，多步必须自设 `stopWhen`；`ToolLoopAgent` 20 步；`WorkflowAgent`（同一个循环放进持久 workflow 的 agent 类）的 `stream()` 无默认上限，`generate()` 是 20。

**陷阱：** 任务真需要 25 步时默认 20 步会悄悄截断，看起来像"没做完"而不报错。看 `stoppedBy`：`model`、`stop-condition`、`tool-without-execute`、`approval` 之一，直接说明为什么停。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/agents/loop-control；https://ai-sdk.dev/docs/agents/overview（2026-12-15 读）

</details>
