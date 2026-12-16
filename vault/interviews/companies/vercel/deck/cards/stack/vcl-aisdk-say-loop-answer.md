---
id: vcl-aisdk-say-loop-answer
node: stack.ai-sdk
type: qa
step: 7
---
## Q
面试里被问"你怎么控制一个 agent 循环：怎么停、怎么在步骤之间换模型换工具、怎么看它为什么停了"，怎么答？

## A
**agent 是"模型在循环里调工具"；停止预算和换模型换工具都放在代码里（`stopWhen`、`prepareStep`），出问题看 `stoppedBy`。**
1. 每步是一次模型调用，结果回到上下文再决定下一步。
2. 停止四条路：模型不再调工具；被调工具没有 execute；需要审批；停止条件命中。
3. 停止条件自己写：步数只是保险丝（`ToolLoopAgent` 默认 20 步），真正的预算是累计 token、金额、墙钟时间，写成读所有 steps 的函数。
4. 每步前 `prepareStep` 改模型、可用工具、`toolChoice`、压缩 messages；设置只对当前步有效，messages 覆盖会延续。
5. 看 `stoppedBy`：`model` 答完，`stop-condition` 被截断，`tool-without-execute` 和 `approval` 交还外部；`finishReason` 只反映最后一次调用，不能用来判断。
6. 结构化交卷：没有 execute 的 done 工具加强制 `toolChoice`。
7. 密钥放 `toolsContext`，不进 prompt。

**追问：**
- **默认值？** `generateText` / `streamText` 一步，`ToolLoopAgent` 20 步，`WorkflowAgent.stream()` 无上限。
- **为何不全交模型判断结束？** 非确定系统会漏停或死循环，步数和预算要代码兜底。
- **压缩上下文放哪？** `prepareStep` 返回新 messages，自己决定触发时机（如估算超阈值就 `pruneMessages`）。
- **防一直重试同一个失败工具？** 自定义条件检测连续相同失败调用，或用 `activeTools` 从下一步移走；这是工程做法，文档无现成条件。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/agents/loop-control；https://ai-sdk.dev/docs/agents/overview（2026-12-15 读）

</details>
