---
id: vcl-aisdk-loop-stop
node: stack.ai-sdk
type: qa
step: 1
---
## Q
AI SDK 的 agent 循环（loop）在什么情况下停？`ToolLoopAgent`、`generateText`、`streamText` 的默认步数一样吗？

## A
**定义：** AI SDK 把 agent 定义成"LLM 在循环里使用 tool"。一个 step（步）= 一次模型调用，加上它触发的工具执行。`ToolLoopAgent` 负责管消息数组、循环和停止条件。

```mermaid
flowchart TD
  A["一次模型调用"] --> B{"返回 tool call？"}
  B -- "否" --> S1["停：模型答完"]
  B -- "是" --> C{"工具有 execute？"}
  C -- "否" --> S2["停：无 execute"]
  C -- "是" --> D{"需要审批？"}
  D -- "是" --> S3["停：等审批"]
  D -- "否" --> E["执行工具"]
  E --> F{"stopWhen 命中？"}
  F -- "是" --> S4["停：条件命中"]
  F -- "否" --> A
```

图是简化：文档只列出四个停止原因，没有规定判断顺序。

**四种停法：**
- **模型自己答完：** finish reason 不是 tool-calls。
- **被调用的 tool 没有 `execute`：** 结果要由别处提供（前端、队列、人）。
- **tool call 需要审批：** 循环停下等人。
- **`stopWhen` 条件命中。**

**`stopWhen` 的细节：**
- `ToolLoopAgent` 默认 `isStepCount(20)`，这是防"失控循环烧钱"的保险丝；撞到默认上限会在日志里给 warning，显式写出 `stopWhen`（哪怕还是 20）就不报。
- 内置条件：`isStepCount(n)`、`hasToolCall(...names)`（任一个被调用就停）、`isLoopFinished()`（取消上限，文档警告可能无限烧钱）。
- 传数组 = 任一条件满足就停。
- 自定义条件是函数，参数里有所有已完成的 steps，所以能按累计 token 和单价估算成本，超过预算（文档例子是 0.5 美元）就停。
- 20 步是安全阀，不是预算。真正的预算（钱、token、时间）要自己写条件。

**默认值差异（容易说错）：** `generateText` 和 `streamText` 默认只跑一步，要多步必须自己设 `stopWhen`；`ToolLoopAgent` 默认 20 步；`WorkflowAgent`（把同一个循环放进持久 workflow 的 AI SDK agent 类）的 `stream()` 没有默认上限，`generate()` 是 20。

**陷阱：** 默认 20 步在任务真需要 25 步时会悄悄截断，结果看起来像"没做完"而不是报错。要看结果里的 `stoppedBy` 字段才分得清：它的值是 `model`、`stop-condition`、`tool-without-execute`、`approval` 之一，直接说明为什么停。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/agents/loop-control；https://ai-sdk.dev/docs/agents/overview（2026-12-15 读）

</details>
