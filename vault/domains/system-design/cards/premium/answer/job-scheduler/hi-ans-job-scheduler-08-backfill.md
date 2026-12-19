---
id: hi-ans-job-scheduler-08-backfill
node: sd.problem-breakdowns.job-scheduler.answer
type: qa
step: 8
tags: [面试题]
---
## Q
**Backfill · 补 30 天而不压垮 worker**｜面试题 · 必会

面试官：「每天跑一次的工作流，要补过去 30 天的数据。怎么做，才不会把 worker 或下游服务压垮，也不影响今天的正常 run？」

## A
**一句话：** backfill 是一个独立的 job，不是一阵 trigger。它有自己的并发上限，按时间从旧到新、边跑边生成 run；每个 run 带自己的 `scheduled_for`，靠 run 唯一键保证重跑不会重复。

```mermaid
flowchart TD
  B[backfill 记录] --> D[驱动循环]
  D -->|活跃数小于上限| I[插入下一个 run]
  I --> U[唯一键去重]
  U --> Q[低优先级队列]
  L[实时 run] --> H[高优先级队列]
  Q --> W[worker 池]
  H --> W
```

**机制：**
1. `backfill(id, workflow_id, start, end, max_active, state, cursor)` 一行记录整个请求；30 天不一次展开成 30 行 run，而是 `cursor` 指到下一个要生成的 `scheduled_for`。
2. 驱动循环每个 tick：数这个 backfill 的非终态 run 数；小于 `max_active` 就插入 `(workflow_id, cursor)` 的 run，`ON CONFLICT DO NOTHING`，同一个事务里把 `cursor` 推进一天。
3. 优先级：backfill 的任务进低优先级队列，dispatcher 给 backfill 留一个固定的上限，总 lease 数不超过它。实时 run 永远先拿 worker。
4. 重叠策略只管实时触发；backfill run 按自己的上限算，否则「skip」策略会因为今天的 run 还在跑而把补跑全跳过。
5. 暂停：`state = paused`，驱动循环不再插入，在途的跑完；恢复从 `cursor` 接着走。`cursor` 写丢了也不会出错：已存在的 `scheduled_for` 被唯一键挡掉，只重做缺的。
6. 失败：某一天失败不阻塞别的天；结束时返回失败的 `scheduled_for` 列表，对同一区间再提交一次，只会重做没成功的。

**怎么定上限：** 上限来自下游的容量减去实时负载，不是越大越好。算一个例子：每个 run 200 个任务，每个 30 秒，就是 100 task-minutes；30 天共 3,000 task-minutes。如果给 backfill 留 10 个 worker 槽位，耗时 3,000 ÷ 10 = 300 分钟，约 5 小时。`max_active = 3` 时 30 个 run 约 10 批（滑动窗口，不是整齐的批）。

**Staff 层：**
- 「错过的执行全补」（run-all）和 backfill 是同一件事：停机恢复后的补跑也走这个驱动循环和上限，不能一次性全部入队。
- 有「今天的结果依赖昨天」的 workflow，必须从旧到新，`max_active = 1`。
- 补跑的 run 打 `source = backfill` 标签，延迟和失败率指标要和实时 run 分开，否则补跑的排队时间会把实时 run 的 schedule lag 拉高，误报。
- 下游有速率限制时，限的是下游并发，不是 run 数：一个 run 内部可能并行 50 个任务。

<details class="pt" markdown="1"><summary>追问</summary>

- **同一个区间提交两次？** 唯一键让第二次什么都不创建；要强制重做已成功的日期，需要显式 `force`，它建一个 generation 加一的新 run（唯一键是 `(workflow_id, scheduled_for, generation)`，默认 0，实时触发和 backfill 都只用 0）。
- **backfill 跑到一半 DAG 改了？** 还没生成的 run 用新版本，已生成的保持旧版本；要全部用同一版，在提交时固定版本并写进 backfill 记录。

</details>
