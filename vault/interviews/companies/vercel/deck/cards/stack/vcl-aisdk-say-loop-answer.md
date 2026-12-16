---
id: vcl-aisdk-say-loop-answer
node: stack.ai-sdk
type: qa
step: 7
---
## Q
面试里被问"你怎么控制一个 agent 循环：怎么停、怎么在步骤之间换模型换工具、怎么看它为什么停了"，怎么答？

## A
**口述顺序：**
1. agent 就是"模型在循环里调工具"。每一步是一次模型调用，结果回到上下文再决定下一步。
2. 停止有四条路：模型不再调工具；被调的工具没有 execute；需要审批；停止条件命中。
3. 停止条件我会自己写：步数只是保险丝（AI SDK 的 `ToolLoopAgent` 默认 20 步），真正的预算是累计 token、金额和墙钟时间，写成读所有 steps 的函数。
4. 每步之前用 `prepareStep` 改模型、可用工具、`toolChoice`、压缩 messages；这些设置只对当前步有效，messages 的覆盖会延续。
5. 出问题看 `stoppedBy`：`model` 是答完，`stop-condition` 是被截断，`tool-without-execute` 和 `approval` 是交还给外部。`finishReason` 只反映最后一次调用，不能用来判断。
6. 要结构化交卷，用一个没有 execute 的 done 工具加强制 `toolChoice`。
7. 密钥放 `toolsContext`，不进 prompt。

**追问与一句话回答：**
- **默认值？** `generateText` / `streamText` 一步，`ToolLoopAgent` 20 步，`WorkflowAgent.stream()` 无上限。
- **为什么不全交给模型自己判断结束？** 非确定系统会漏停或死循环，步数和预算要在代码里兜底。
- **压缩上下文放哪？** `prepareStep` 返回新 messages，自己决定触发时机，如估算超过某阈值就 `pruneMessages`。
- **怎么防一直重试同一个失败工具？** 自定义条件检测连续相同的失败调用，或用 `activeTools` 把它从下一步移走。这是工程做法，文档没有现成条件。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/agents/loop-control；https://ai-sdk.dev/docs/agents/overview（2026-12-15 读）

</details>
