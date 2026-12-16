---
id: vcl-aisdk-say-steering-answer
node: stack.ai-sdk
type: qa
step: 9
---
## Q
面试里被问"用户在 agent 运行中说'停'或改了目标，应该发生什么"，怎么答？

## A
**口述顺序：**
1. 取消必须协作式且快：不再发起新的工具调用，能安全取消的在途调用取消，**绝不放弃做到一半的写操作**。
2. 把已经做完的事持久化，后续的"继续""撤销"才有依据。
3. 用户中途追加的话先排队，在下一个 step 边界读入，而不是硬插进正在执行的工具。
4. 如果模型还没产出任何内容，可以直接取消这次调用带着新消息重来；已有输出就等边界。
5. 例子：AI SDK 的 `steer()` 在 step 边界投递，`interrupt: true` 只在模型未产出时取消；`queue()` 等当前任务做完。Vercel Agent 的 Slack 里用 `@Vercel stop` 中断。
6. 注意打断可被滥用：限制每次调用接受的打断次数并设总超时，被取消的模型调用仍可能被服务商计费。

**追问与一句话回答：**
- **停的时候工具正在写数据库？** 让它完成或回滚到一致状态，写操作要幂等，停止后向用户报告停在哪一步。
- **改目标要不要重新计划？** 新目标会改变目标、操作或范围时，已批准的计划不能沿用，要重新提出计划再审批（Vercel Agent 的计划模型就是这样）。
- **steering 和重新发一条新消息有什么区别？** steering 加入正在跑的循环、保留已有的上下文和进度；新消息是新的一轮。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/agents/loop-control；https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/agent/chat/permissions（2026-12-15 读）

</details>
