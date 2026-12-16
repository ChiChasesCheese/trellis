---
id: vcl-aisdk-steering-stop
node: stack.ai-sdk
type: qa
step: 6
---
## Q
agent 正在跑，用户发来"停""改一下目标"或追加一句话，AI SDK 和 Vercel Agent 在 Slack 里各怎么处理？

## A
**AI SDK 的 steering（实验性）：** 创建一个 steering 对象传给调用，循环运行时调用 `steer(message)`。
- **投递时机：** 消息在下一个 step 边界加入，也就是当前 step 和它的工具调用都做完之后，**正在运行的工具永远不会被打断**。每条消息是独立的 user 消息，按发送顺序加入。
- 模型已经答完但还有等待的消息时，循环多跑一步。停止条件仍然有效：`generateText` / `streamText` 默认一步，不设 `stopWhen` 就收不到（`steer()` 会报 `stop-condition`）。
- **`interrupt: true`：** 如果当前这次模型调用还没产出任何文本、reasoning、工具输入，就取消它，带着新消息在同一个 step 里重来；这个 step 编号不变、不计入停止条件。已经有输出或工具在跑时，退化为边界投递。被取消的调用服务商仍可能计费，但不进 `usage`，所以文档提醒：用户能打断就要限制次数并设 `timeout`，因为 `isStepCount` 不数打断。
- **`queue(message)`：** 追加的后续任务，等模型给出不带工具调用的最终回答后才加入，一次一个任务。
- 如果 `prepareStep` 用 `initialMessages`（原始输入消息，区别于之后累积的响应消息）重建 messages，会把 steering 消息丢掉，`steer()` 报 `removed-by-prepare-step`。要基于 `messages` 改。
- 流里对应 `steering-message` 部件，在对应 `start-step` 之前发出。

**Vercel Agent 在 Slack：** 在线程里发 `@Vercel stop` 随时中断；中断后要新开一条带 `@Vercel` 的消息才开始新请求。Agent 先发"工作中"状态，回答保持简短。

```mermaid
flowchart TD
  A["用户发新消息"] --> B{"模型调用刚开始？"}
  B -- "是且 interrupt" --> C["取消并重做本步"]
  B -- "否" --> D["等当前步和工具结束"]
  D --> E["作为 user 消息加入"]
  C --> E
  E --> F["下一步看到新消息"]
```

**设计结论：** 取消要快但不留半截写操作，所以边界投递加"只在没产出时才打断"是合理的折中。更强的"立即停"只能由用户命令（如 `@Vercel stop`）触发，而且应在工具调用之间生效。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/agents/loop-control；https://ai-sdk.dev/docs/agents/overview；https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/agent/chat/permissions（2026-12-15 读）

</details>
