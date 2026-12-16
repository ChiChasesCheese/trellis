---
id: vcl-aisdk-say-steering-answer
node: stack.ai-sdk
type: qa
step: 9
---
## Q
面试里被问"用户在 agent 运行中说'停'或改了目标，应该发生什么"，怎么答？

## A
**口述（6 点）：**
1. 取消要协作式且快：不再发起新工具调用，能安全取消的在途调用取消，**绝不放弃做到一半的写操作**。
2. 把已完成的事持久化，后续"继续""撤销"才有依据。
3. 用户中途追加的话先排队，在下一个 step 边界读入，不硬插进正在执行的工具。
4. 模型还没产出内容时可取消这次调用、带新消息重来；已有输出就等边界。
5. 例：AI SDK 的 `steer()` 在 step 边界投递，`interrupt: true` 只在模型未产出时取消，`queue()` 等当前任务做完；Vercel Agent 在 Slack 用 `@Vercel stop`。
6. 打断可被滥用：限制每次调用接受的打断次数并设总超时；被取消的模型调用服务商仍可能计费。

**追问：**
- **停时工具正在写数据库？** 让它完成或回滚到一致状态，写操作要幂等，停后向用户报告停在哪一步。
- **改目标要重新计划吗？** 新目标改变目标、操作或范围时，已批准的计划不能沿用，要重新出计划再审批（Vercel Agent 的计划模型就是这样）。
- **steering 和发新消息区别？** steering 加入正在跑的循环、保留上下文和进度；新消息是新一轮。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/agents/loop-control；https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/agent/chat/permissions（2026-12-15 读）

</details>
