---
id: hi-sdx-fu-job-scheduler-job-completion-counter
node: more.fu-job-scheduler
type: qa
step: 4
tags: [面试题]
---
## Q
**Job 什么时候算完成 · 计数与部分失败**｜面试题 · 必会

面试官：「一个 job 有 1,000 个任务，其中 3 个重试耗尽后失败。job 什么时候算完成？状态是什么？状态接口返回什么？如果任务之间有依赖，数据模型和任务释放要怎么变？」

## A
**一句话：** job 行存 `tasks_total` 和 `tasks_open`（还没到终态的任务数）；任务到终态时，在写入它结果的**同一个事务**里把 `tasks_open` 减一，减到 0 时 job 终态。失败怎么处理由 `on_task_failure` 决定：`fail_fast` 或 `continue`。

```mermaid
flowchart TD
  T[任务到终态] -->|同事务 open 减一| J[job 行]
  J -->|open 大于 0| R[继续]
  J -->|open 等于 0| F[推导 job 状态]
  T -->|fail_fast 且失败| C[取消其余任务]
  C --> J
```

| 策略 | 首个任务失败后 | 适合 |
|---|---|---|
| `fail_fast` | 取消还没开始的，让在跑的收到停止信号 | 结果是整体，缺一块就没用 |
| `continue` | 其余照常跑完 | 互相独立的批量处理 |

**状态怎么推导：** 全成功是 `succeeded`；全失败或被 `fail_fast` 终止是 `failed`；有成功也有失败是 `partially_failed`；用户取消是 `cancelled`。不要存一个手写的状态字段再靠代码维护，从计数和策略推出来。

**半失败 job 的状态接口：** 返回 `partially_failed`，各状态个数（成功 997、失败 3、取消 0），前 N 个失败任务的 id 和错误；完整失败列表走分页的任务接口。只给一个「失败」，调用方无法决定要不要重试。

**依赖图：** 任务多一个 `unmet` 计数，上游到终态时下游减一，减到 0 才就绪；被失败上游跳过的任务也算终态，也要把 `tasks_open` 减一，否则 job 永远不结束。`tasks_open` 的规则不变。

**Staff 层：**
- 重复上报不能减两次：减 `tasks_open` 以「本任务从非终态转终态」的条件更新成功为前提。
- 热点行：一个 job 的所有任务都改同一行。假设每次持锁 1 ms，每秒 1,000 个任务完成就把这一行占满（1,000 × 1 ms = 1 s）。办法：把计数拆成 K 行，各自减，只有某一行减到 0 时才求和判断。
- `fail_fast` 的取消和用户取消走同一条路径，终态原因记 `failed_fast`，不要混成 `cancelled`。

<details class="pt" markdown="1"><summary>追问</summary>

- **谁来决定 `on_task_failure`？** 提交 job 时由客户端指定，写进 job 行，之后不可改；默认选 `continue`，因为 `fail_fast` 会丢掉已经花钱算出来的结果。
- **重试耗尽之前算失败吗？** 不算。任务的终态只在 attempt 用尽之后才出现，job 的计数只看终态。

</details>
