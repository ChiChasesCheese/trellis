---
id: aie-idempotent-steps
node: t04.durable-execution-checkpoint
type: qa
step: 6
tags: [考点]
---
## Q
**Durable execution · 能 resume，不等于只执行一次**｜考点 · 必会

人已经批准了一次"发送"，那条消息为什么还可能发出两遍？

## A
**一句话：** 批准只决定能不能执行，不保证只执行一次。发送成功之后、保存状态之前崩溃，从旧快照恢复就会再发一遍。

```mermaid
flowchart TD
  A["批准"] --> B["发送成功"]
  B --> C["崩溃：状态没存"]
  C --> D["从旧快照恢复"]
  D --> E["再发一遍"]
```

**为什么：** step 可能已经执行成功，worker 却在上报前一刻崩溃，系统只能重试。所以 Temporal 建议 activity 都做成幂等，用 run id 加 activity id 当 idempotency key，由下游服务自己去重。

**实测（单一作者的预印本，五个 agent 框架，固定版本）：**
- LangGraph 1.2.9：被 SIGKILL 后，会重新执行已经持久化记录过的工作。
- CrewAI 1.15.2：从 checkpoint 恢复时重跑已完成的、有副作用的方法，和它自己写的说明相反。
- DBOS 2.27.0：同样的"崩溃加等人批准"场景，只做了一项探测，被探测的各项都符合。它的文档写的是：恢复时从最后完成的 step 继续，被打断的 step 从头再来。
- LangGraph 的持久化后端（SQLite、Postgres）上：同一个挂起的审批如果被 k 个进程同时恢复，被审批的动作会执行 k 次（论文测的 40 个格子里，36 个的重复率是 100%）。双击按钮、两个人各点一次，都是这个情形。

**做法：** 只读 step 重跑只是多花钱，可以放过；对外写的 step 必须带 key。在 CI 里用 `kill -9` 打断每一个 step，再数副作用发生了几次。

**反方：** 那篇论文是单一作者的预印本。DBOS 做的是恢复时从最后完成的 step 继续，这不等于下游恰好收到一次：写外部的那一步仍要靠 key 去重。

<details class="pt" markdown="1"><summary>出处</summary>

- https://docs.temporal.io/activity-definition.md
- https://docs.dbos.dev/python/tutorials/step-tutorial
- https://arxiv.org/pdf/2608.03836 （五个框架的恢复语义实测）
- https://openai.github.io/openai-agents-python/human_in_the_loop

</details>
