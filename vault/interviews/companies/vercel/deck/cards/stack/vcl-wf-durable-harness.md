---
id: vcl-wf-durable-harness
node: stack.workflow
type: qa
step: 6
---
## Q
`durable-harness` 怎么让 Claude Code 这类本来把会话放在进程内存里的 harness 扛住函数超时和崩溃？

## A
**每次调用前写意图、后写结果到持久日志，崩溃后新函数读日志续跑：已完成的不再执行、不重复付 token，被中断的结果未知，交给模型判断。**

**问题：** coding agent 的 harness（包在模型外、提供工具和会话管理的程序，Claude Code、Codex 都是）把一个回合的状态放进程内存；函数超时、连接断了，回合就丢，做完的步骤重做、重复付 token。

**做法：**
1. 每次模型或工具调用**之前**写**意图**到持久日志（World，Workflow SDK 的可插拔后端：存储加队列加流），结束后写**结果**。
2. 回合有一条队列消息兜底：函数死了，队列把回合交给新函数，它读日志从断点继续。
3. 日志能回答：哪些完成了、哪些正在跑、哪些没开始。

```mermaid
sequenceDiagram
  participant H as harness
  participant L as 持久日志
  participant Q as 队列
  H->>L: 写意图 A
  H->>L: 写结果 A
  H->>L: 写意图 B
  Note over H: 函数超时死亡
  Q->>H: 新函数接手回合
  H->>L: 读日志：A 已完成
  H->>L: B 只有意图
```

**恢复规则：**
- 已完成的调用读日志结果，不再执行，不重复付 token。
- 被中断的工具若标成 `replay: 'safe'` 就重新执行；其他不重做，作为"可能已执行"返回给模型，由它决定先查再说（未知结果交给有上下文的一方判断）。
- 自己维护会话文件的 harness（Claude Code 的 transcript、Codex 的 rollout、OpenCode 的事件库）把每条记录镜像进日志，新函数或新 Sandbox 据此重建。
- 附带：不是每个 agent 任务都需要沙箱；数据库查询、API 调用可在函数里执行，凭据就不进沙箱。

**与 Workflow SDK 的区别（我的推理，文章没这样写）：** workflow 靠确定性重放；harness 回合里的模型输出重放时不一定相同，所以用"意图加结果"日志。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/making-every-harness-durable；https://vercel.com/docs/frameworks/agents/eve（2026-12-15 读）

</details>
