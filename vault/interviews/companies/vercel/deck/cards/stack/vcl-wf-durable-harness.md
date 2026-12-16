---
id: vcl-wf-durable-harness
node: stack.workflow
type: qa
step: 6
---
## Q
`durable-harness` 怎么让 Claude Code 这类本来把会话放在进程内存里的 harness 扛住函数超时和崩溃？

## A
**问题：** coding agent 的 harness 把一个回合（turn）的状态放在进程内存里。函数超时、连接断了，这个回合就丢了，已经做完的步骤会重做，还要重复付模型 token。

**做法：**
1. 先说两个词：harness 是包在模型外面、提供工具和会话管理的那层程序（Claude Code、Codex 都是）；World 是 Workflow SDK 的可插拔后端（存储加队列加流）。每次模型调用或工具调用**之前**写一条**意图**（intent）到持久日志（World），调用结束后写**结果**（outcome）。
2. 回合本身有一条队列消息兜底：函数死了，队列把这一回合交给新的函数，新函数读日志，从断点继续。
3. 崩溃后日志能回答三件事：哪些完成了、哪些正在跑、哪些没开始。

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
- 已完成的调用从日志读结果，不再执行，所以不会重复付 token。
- 被中断的工具如果标成 `replay: 'safe'`，重新执行；其他工具不重做，而是作为"可能已执行"返回给模型，由模型决定先查一查再说。这是处理"未知结果"的务实办法：交给有上下文的一方判断。
- 自己维护会话文件的 harness（Claude Code 的 transcript、Codex 的 rollout、OpenCode 的事件库），每条记录都镜像进日志，新函数或新 Sandbox 可以据此重建。
- 附带的架构提示：不是每个 agent 任务都需要沙箱。数据库查询、API 调用可以在函数里执行，这样凭据根本不会进沙箱。

**与 Workflow SDK 的区别（我的推理，文章没有这样写）：** workflow 靠确定性重放；harness 的回合里有模型输出，重放时不一定相同，所以这里的做法是"意图加结果"的日志：已完成的调用读结果，不重新执行。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/making-every-harness-durable；https://vercel.com/docs/frameworks/agents/eve（2026-12-15 读）

</details>
