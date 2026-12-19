---
id: hi-sdx-fu-workflow-scheduler-45min-answer
node: more.fu-workflow-scheduler
type: qa
step: 1
tags: [面试题]
---
## Q
**Workflow Scheduler · 45 分钟完整答法**｜面试题 · 必会

面试官：「设计一个分布式的任务和工作流调度器。工作流是任务组成的 DAG（有向无环图），挂着调度；到点启动、不能启动两次；任务由 worker 在 lease 下领取；失败重试；上游完成后才跑下游；上一次还没跑完下一次又到点了怎么办。」

## A
**一句话：** 一个 Postgres 状态库做唯一真相；触发靠 run 行上的唯一键，领取靠条件更新加 lease（带过期时间的领取）与 fencing token（递增的 attempt 号，旧 worker 的迟到写入因它被拒），依赖靠每个任务的 `unmet`（还没到终态的上游个数）。队列只是加速，崩溃后以数据库为准。

```mermaid
flowchart TD
  T[触发循环] -->|唯一键插入 run| DB[状态库]
  DB --> D[分发器 条件领取]
  D --> W[worker 池]
  W -->|完成 减 unmet| DB
  R[对账器] --> DB
  A[API] --> DB
```

| 时间 | 做什么 |
|---|---|
| 0-5 | 追问：调度类型、worker 死了任务能否跑两次、规模、精度、重叠策略、停机后补哪些 |
| 5-15 | 实体和 API，状态机 |
| 15-30 | 触发、分发、DAG 就绪 |
| 30-45 | 深挖两个，再讲故障 |

**5 分钟里报的数：** 假设 5 万个 run/天、每个 10 个任务，就是 50 万任务/天，平均 5.8 个/秒。但 cron 扎堆在整点：其中 5,000 个 run 同一分钟触发，就是 5 万任务 ÷ 60 秒 ≈ 833 个/秒。一行 `task_run` 约 500 字节，一天 250 MB，保留 7 天 1.75 GB。一个主库够用，不先谈分片。

**15-30 分钟：**
- **实体：** `workflow_def`（带版本）、`schedule`、`run`（唯一键 `(workflow_id, scheduled_for)`）、`task_run`、`attempt`。run 的状态由 task 状态推出来。
- **触发：** 每个实例都轮询 `next_fire_at`；插入 run 与推进 `next_fire_at` 在同一个事务，重复插入被唯一键拒绝。
- **分发与 DAG：** 就绪的任务被条件更新领取，拿到过期时间和 attempt 号；任务成功时在同一个事务里给下游 `unmet` 减一，减到 0 才就绪。

**30-45 分钟挑两个深挖：** ① lease 与 fencing；② 重叠、错过、backfill（独立 job，有自己的并发上限）。其余放在故障里一句话带过。

**刻意不做：** exactly-once（做 at-least-once 加幂等）、多地域、DAG 的编写界面、运行时动态生成任务。说出来，等于划了范围。

**Staff 层：**
- 这题比 cron 调度器多出来的是 DAG 版本固定、重叠策略、backfill、`unmet` 计数和失败策略；触发和 lease 的机制照搬。
- 先用一句话报答案，再问「想先深入哪里」，把选择权交给面试官，时间不会花在他不关心的地方。
- 说明默认值和理由：重叠默认 skip（不让慢 run 越堆越多）、错过默认 latest。

<details class="pt" markdown="1"><summary>追问</summary>

- **取消一个在跑的 workflow？** run 上置取消标志，停止领取新任务，worker 在下一次 heartbeat 收到信号后停；剩下的标记 cancelled，不响应的任务靠 lease 过期杀掉；完成和取消赛跑，转换用条件更新。
- **有的任务 10 小时？** 按预期时长分队列，heartbeat 带进度，长任务拆成阶段。
- **怎么知道它健康？** 看最老的未启动 run 已经晚了多久、lease 过期率、队列最老任务的年龄。
- **补 30 天？** 独立的限速 backfill，并发上限来自下游容量。

</details>
