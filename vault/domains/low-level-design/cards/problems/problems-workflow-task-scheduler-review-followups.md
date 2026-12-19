---
id: problems-workflow-task-scheduler-review-followups
node: problems.components.workflow-task-scheduler
type: qa
step: 5
---
## Q
评审环节面试官接着问：加持久化怎么改？做成多进程呢？每个 worker 要限速呢？到 100 万个任务会先坏在哪？每个用一句话答，再说各自动哪一层。

## A
**四个追问都动状态机外面的东西，状态机本身一行不改。**

- **持久化**："任务和尝试存两张表，状态机是唯一的真相；重启时重新加载，`running` 的任务按未知结果重新排队，所以任务必须幂等。"改的是加载和保存，`complete` 的每次状态迁移变成一个事务
- **多进程**："把进程内的锁换成带租约和围栏令牌的条件更新。"`assign` 变成一条语句：按 `(priority, seq)` 选一行并改成 `running`（Postgres 里是 `UPDATE ... WHERE id = (SELECT ... ORDER BY priority, seq LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING`），租约过期的 `running` 也能被重新领走；返回的尝试号写结果时必须带上，迟到的 worker 写不进去
- **每个 worker 限速**："`assign` 前先问令牌桶，桶按需补充。"桶里没令牌就返回 `None`，任务留在堆里；时钟仍然注入，补充量是 `elapsed × rate`
- **100 万个任务**："先坏的是墓碑、递归和一次性加载。"

```mermaid
flowchart TD
    A[100 万任务] --> B[取消留墓碑]
    A --> C[深链递归]
    A --> D[一次载入内存]
    B --> E[弹出时丢弃并定期重建堆]
    C --> F[迭代遍历]
    D --> G[分块加载依赖]
```

- **墓碑**：被取消的任务留在堆里，堆比活任务多；弹出时丢弃，墓碑占比过高时 `heapify` 重建
- **递归**：遍历后代用显式栈，深链不会撞递归上限
- **加载**：任务和边分块读入，只保留 `pending` 和 `ready` 的计数；已完成的任务不必常驻内存
- **公平**：一个租户的 100 万任务不能占住堆，每租户一个堆，按轮转取

<details class="pt" markdown="1"><summary>追问</summary>

- 重启后 `running` 的任务为什么不直接标成功？崩溃时结果未知，标成功会漏做，标失败会重复做；按未知重新排队并要求幂等
- 多进程下 `attempts` 谁加？领取那条条件更新里加，读和写在同一条语句里

</details>

**知识点：** 持久化与恢复（Persistence）、限流（Rate Limiting）、规模化推演（Scaling Analysis）
