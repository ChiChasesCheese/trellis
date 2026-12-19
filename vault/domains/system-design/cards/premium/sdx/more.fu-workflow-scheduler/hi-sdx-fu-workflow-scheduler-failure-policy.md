---
id: hi-sdx-fu-workflow-scheduler-failure-policy
node: more.fu-workflow-scheduler
type: qa
step: 4
tags: [面试题]
---
## Q
**上游失败了，下游怎么办**｜面试题 · 必会

面试官：「DAG 里一个任务重试耗尽后失败了。它的下游怎么处理？清理任务、通知任务呢？run 最后算成功还是失败？」

## A
**一句话：** 失败策略是每个任务（或每条边）的一条规则，在 `unmet` 减到 0 时，根据上游里有几个没成功来决定本任务是就绪还是跳过。跳过是一个记录下来的状态，带原因，它自己的下游也按同一条规则处理。

```mermaid
flowchart TD
  E[extract] --> TR[transform]
  TR --> L[load]
  E --> C[cleanup]
  TR --> C
  L --> N[notify]
```

假设 `transform` 失败。默认规则下 `load` 与 `notify` 变成 `skipped`；`cleanup` 如果配成「全部终态就跑」，仍然执行。

| 策略 | 条件 | 适合 |
|---|---|---|
| skip | 有上游失败就跳过 | 普通 ETL 链：上游没数据，跑了也是错的 |
| run anyway | 上游全部到终态就跑 | 清理、释放资源、发通知 |
| fail run | 首个失败即让整个 run 失败 | 严格流程：部分成功比全失败更危险 |

**怎么实现：**
- 每个任务存规则名；`unmet = 0` 时读 `bad`（没成功的上游数）：skip 规则 `bad > 0` 则 `skipped`；run-anyway 规则无论 `bad` 是多少都就绪。
- 状态里 `skipped`（上游的结果决定）和 `cancelled`（人或策略主动停）分开；`skipped` 带 `reason = upstream_failed:transform`，排查时顺着原因找到根。
- fail run：首个失败后 run 进 `failing`，走取消的同一条路径，把 pending 的都取消，在跑的收到 heartbeat 信号后停。
- run 状态由任务状态推导：任何一个任务 `failed` 则 run `failed`，即使清理任务成功；全成功才 `succeeded`；摘要保存各状态个数（成功 2、失败 1、跳过 2），运维一眼知道范围。

**Staff 层：**
- 清理任务自己失败，run 也要失败，而且要报警：泄漏资源比数据不全更隐蔽。
- 默认选 skip 是因为下游读上游的输出，没有输出时「继续跑」只会产出错数据；run-anyway 只给不读上游输出的任务。
- Airflow 把这件事叫 trigger rule：默认 `all_success`，`all_done` 就是 run anyway，`none_failed` 是「上游成功或被跳过都可以」。分支之后的汇合任务如果还用默认规则，会因为某个分支被跳过而跟着被跳过，文档对这种汇合任务推荐 `none_failed_min_one_success`。
- 重试发生在失败策略之前：策略只看重试耗尽后的终态。

<details class="pt" markdown="1"><summary>追问</summary>

- **整个 run 的超时算什么状态？** 当作所有未到终态的任务被取消，原因记 `run_timeout`，run 为 `failed`。
- **跳过的任务算没跑，要不要计费或算 SLA？** 不算执行，算 run 的一部分；SLA 看 run 的结果和完成时间。

</details>
