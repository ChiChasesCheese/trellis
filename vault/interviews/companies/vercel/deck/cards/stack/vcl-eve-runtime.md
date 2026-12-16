---
id: vcl-eve-runtime
node: stack.eve-skills
type: qa
step: 2
---
## Q
eve agent 在运行时靠什么扛崩溃、隔离代码、等审批、做评测？它和 `ToolLoopAgent`、`WorkflowAgent` 怎么选？

## A
**运行时五样：**
- **持久会话：** 在 Vercel 上每个 eve 会话就是一个 workflow（持久执行：每步有检查点），会话可以暂停，扛住崩溃和部署后从断点继续。已完成的 step 重放时用记录的结果，但**被中断的那个 step 可能再执行一次**，所以发邮件、建记录、扣款的工具要幂等。
- **每个 agent 一个沙箱：** agent 生成的代码被当成不可信，不进你的应用运行时。沙箱跑在与 harness（控制 agent 的程序）**不同的安全上下文**里；部署后是 Vercel Sandbox，本地可用 Docker、microsandbox 或 just-bash，也可以自写适配器。
- **审批：** 工具上的 `approval` 字段（`never()`、`once()`、`always()`、`auto()`、`steered()` 或策略）。等待的回合保持打开，可以几秒也可以几天，不占算力，进程重启后仍在。三条要点：**省略 `approval` 就等于 `never()`，工具直接执行**，所以高风险工具必须自己加；批准**只是同意**，批准后的调用仍用**发起请求的用户**的身份和凭据运行，不是批准人的；批准**不会让副作用变成恰好一次**，非幂等的动作要自己带幂等键。
- **追踪：** 每个回合产生 OpenTelemetry trace，包含每次模型和工具调用，在 Vercel 上显示在 Observability 的 Agent Runs 页（详见追踪那张卡）。
- **评测：** `defineEval` 写打分脚本（发一条消息、断言完成、断言调用了某工具、检查回复内容），`eve eval` 可本地跑，也能指向已部署应用或接进 CI。

```mermaid
flowchart TD
  A["channel 收到消息"] --> B["会话 workflow"]
  B --> C["模型调用"]
  C --> D{"approval 策略？"}
  D -- "要人批" --> E["挂起等人"]
  E --> F["批准后继续"]
  D -- "放行" --> G["沙箱执行"]
  F --> G
  G --> C
```

**怎么选（Vercel 的比较指南）：**

| | `ToolLoopAgent` | `WorkflowAgent` | eve |
|---|---|---|---|
| 执行状态 | 内存里 | 持久的 workflow step | 持久会话 |
| 中断后 | 应用自己处理 | 用保存的 step 结果 | 从最后完成的 step 继续 |
| 工具错误 | 应用处理重试 | `'use step'` 工具最多重试 3 次 | 错误返回给模型 |
| 审批字段 | `toolApproval` / `needsApproval`，应用自己续上 | `needsApproval`，决定在之后的调用里带回，hook 可挂起 | `approval`，会话等决定 |
| 渠道 | 自己集成 | 自己集成 | 内置 |

- 单个 AI 功能、应用能自己处理中断，用 `ToolLoopAgent`。
- 已完成的模型调用和工具结果必须扛住中断、编排跨数小时到数天，用 `WorkflowAgent`。
- 要 Slack 线程、定时任务、审批、子 agent、评测一整套，用 eve。指令和 skill 是 markdown，非工程人员也能读和改。
- `WorkflowAgent` 不支持 `experimental_steering`、`experimental_toolCallers`（code mode）和 `onStepError`。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/frameworks/agents/eve；https://vercel.com/blog/introducing-eve；https://vercel.com/kb/guide/eve-vs-ai-sdk-agents-vs-workflowagent；https://eve.dev/docs/human-in-the-loop（2026-12-15 读）

</details>
