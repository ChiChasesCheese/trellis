---
id: hi-ans-job-scheduler-07-version-pin
node: sd.problem-breakdowns.job-scheduler.answer
type: qa
step: 7
tags: [面试题]
---
## Q
**Workflow 定义版本 · 在途 run 与改动**｜面试题 · 必会

面试官：「用户在工作流跑到一半时改了 DAG：加了一个任务，删了一个任务。正在跑的 run 怎么办？暂停、改调度时间、改 DAG，分别对已经在跑的和下一次触发有什么影响？」

## A
**一句话：** 定义表只追加不覆盖，run 创建时写下它用的 `def_version`，并按那个版本一次性展开所有 `task_run` 行。编辑只产生新版本，在途 run 继续用旧版本，下一次触发才用新版本。

```mermaid
flowchart TD
  E[用户编辑 DAG] --> V4[插入版本 v4]
  V4 --> S[调度指向 v4]
  S --> N[下次触发的 run 用 v4]
  R41[在途 run 41] --> P3[固定在 v3]
  P3 --> T[task_run 按 v3 展开]
  V4 -.不影响.-> P3
```

**为什么必须固定：** run 创建时每个 `task_run` 的 `unmet`（还没到终态的上游个数）是按那一版的边算的。在途时加一个节点，它的上游没有行可等；删一个节点，下游的 `unmet` 永远减不到 0，run 卡死。所以一个在途 run 的节点集合不允许增减。

| 操作 | 在途 run | 下次触发 |
|---|---|---|
| 改 DAG | 不动 | 用新版本 |
| 暂停 | 跑完，不取消 | 不再触发 |
| 改调度 | 不动 | 保存时重算 `next_fire_at` |
| 删除 | 跑完 | 软删除，不再触发 |

**Staff 层：**
- **暂停与恢复：** 暂停 = 触发查询带 `enabled = true`，已物化但未开始的 run 按策略取消或保留（要说明选了哪个）。恢复时 `next_fire_at` 取「现在之后的下一个时刻」，不补暂停期间的空档：暂停是人的决定，要补就显式提交 backfill。
- **改调度的事务：** 保存新 schedule 和重算 `next_fire_at` 在同一个事务里，否则中间崩溃会按旧的 cron 触发一次。
- **最大迟到：** 补跑的 run 如果 `scheduled_for` 比 `now - max_lateness` 还旧（比如 6 小时前的提醒），直接记为 `skipped`，不执行，因为结果已经没有意义。
- **旧版本保留：** 按引用计数保留，任何 run 还引用的版本不能删；定义是几 KB 的 JSON，保留全部版本的成本可以忽略。
- 持久工作流引擎（replay 引擎）固定代码版本，是为了重放时步骤序列一致；这里固定的是为了计数器一致，做法同一个：版本在 run 创建时写死。

<details class="pt" markdown="1"><summary>追问</summary>

- **想让在途 run 也用上新 DAG？** 取消它再按新版本起一个 run：唯一键是 `(workflow_id, scheduled_for, generation)`，新 run 同一个 `scheduled_for`、generation 加一，不要原地改。
- **run 跑了三天，旧版本能删吗？** 不能；引用计数大于 0 就保留，run 归档后才清理。

</details>
