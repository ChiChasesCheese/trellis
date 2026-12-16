---
id: vcl-aisdk-steering-stop
node: stack.ai-sdk
type: qa
step: 6
---
## Q
agent 正在跑，用户发来"停""改一下目标"或追加一句话，AI SDK 和 Vercel Agent 在 Slack 里各怎么处理？

## A
**取消要快但不能留半截写操作，所以 AI SDK 在 step 边界投递新消息，正在跑的工具永不被打断；只有当前模型调用还没产出任何东西时才可选地取消重来。**

**AI SDK steering（实验性）：** 创建 steering 对象传给调用，循环运行时 `steer(message)`。
- **时机：** 下一个 step 边界加入（当前 step 和工具调用做完之后）；每条是独立 user 消息，按发送顺序。
- 模型已答完但还有等待消息，循环多跑一步。停止条件仍有效：`generateText` / `streamText` 默认一步，不设 `stopWhen` 收不到（`steer()` 报 `stop-condition`）。
- **`interrupt: true`：** 当前模型调用还没产出文本、reasoning、工具输入时取消，带新消息在同一 step 重来（step 编号不变、不计入停止条件）；已有输出或工具在跑则退化为边界投递。被取消的调用服务商仍可能计费但不进 `usage`，`isStepCount` 不数打断，所以限制打断次数并设 `timeout`。
- **`queue(message)`：** 追加后续任务，模型给出不带工具调用的最终回答后才加入，一次一个。
- `prepareStep` 用 `initialMessages`（原始输入消息，不含之后累积的响应）重建 messages 会丢掉 steering 消息，`steer()` 报 `removed-by-prepare-step`；要基于 `messages` 改。
- 流里对应 `steering-message` 部件，在对应 `start-step` 之前发出。

**Vercel Agent 在 Slack：** 线程里 `@Vercel stop` 随时中断；要新请求须新开一条带 `@Vercel` 的消息。先发"工作中"状态，回答简短。

```mermaid
flowchart TD
  A["用户发新消息"] --> B{"模型调用刚开始？"}
  B -- "是且 interrupt" --> C["取消并重做本步"]
  B -- "否" --> D["等当前步和工具结束"]
  D --> E["作为 user 消息加入"]
  C --> E
  E --> F["下一步看到新消息"]
```

更强的"立即停"只能由用户命令（如 `@Vercel stop`）触发，且应在工具调用之间生效。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/agents/loop-control；https://ai-sdk.dev/docs/agents/overview；https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/agent/chat/permissions（2026-12-15 读）

</details>
