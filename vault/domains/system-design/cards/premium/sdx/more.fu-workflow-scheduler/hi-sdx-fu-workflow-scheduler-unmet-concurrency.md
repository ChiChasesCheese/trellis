---
id: hi-sdx-fu-workflow-scheduler-unmet-concurrency
node: more.fu-workflow-scheduler
type: qa
step: 3
tags: [面试题]
---
## Q
**`unmet` 计数 · 重复上报、同时完成与崩溃**｜面试题 · 必会

面试官：「用计数发现就绪任务，听起来简单。worker 把成功上报了两次会怎样？两个上游同一毫秒完成呢？写成功和减计数之间崩溃呢？拿测试证明。」

## A
**一句话：** 每个问题靠一条数据库条件更新解决：减计数只在「本任务自己从 running 变终态」成功时发生；翻转为就绪是带 `unmet = 0 AND state = 'pending'` 的条件更新；写状态和减计数在同一事务。

```python
def test():                                     # a -> b, c -> d：d 有两个上游
    db.executemany("insert into t values('r1',?,?,0,?)",
                   [("a", 0, "running"), ("b", 1, "pending"), ("c", 1, "pending"), ("d", 2, "pending")])
    state = lambda i: db.execute("select state, unmet from t where id=?", (i,)).fetchone()
    finish("r1", "a", "succeeded"); finish("r1", "a", "succeeded")   # 重复上报
    assert state("b") == ("ready", 0) and state("d") == ("pending", 2)
    db.execute("update t set state='running' where id in ('b','c')")
    finish("r1", "b", "succeeded"); assert state("d") == ("pending", 1)
    finish("r1", "c", "failed");    assert state("d") == ("skipped", 0)
```

**三个细节：**
- **为什么同一个事务：** 先写成功、再减计数，两步之间崩溃，下游的 `unmet` 永远大于 0，run 卡死，没有任何东西报错。
- **重复上报只减一次：** 减计数以「本任务自己的状态从 running 变成终态」为前提，条件更新改到 0 行就什么都不做。worker 重发成功、网络重试都安全。
- **同时完成：** 两个事务对同一个下游行的减法被行锁串行化；翻转状态是条件更新，只有一个成功，即使两个都尝试，就绪也只发生一次。

```mermaid
flowchart TD
  A[上报成功] --> B{本任务 running 变终态}
  B -->|改到 0 行| X[重复 什么都不做]
  B -->|改到 1 行| C[下游 unmet 减一]
  C --> D{归零且待命}
  D -->|条件更新成功| R[翻转为 ready]
  D -->|已被别人翻转| X
```

**Staff 层：**
- 同一事务内做完，是因为崩溃只有两种结果：整体提交或整体回滚。回滚后任务仍是 running，lease 到期后别的 worker 重做，计数不会少减。
- 想验证：把「写状态」和「减计数」拆成两个事务，在中间 kill 进程，下游就停在 `unmet = 1`；这是测试里最容易漏的场景。
- Postgres 默认的 read committed 下，对同一行的 `unmet = unmet - 1` 会等行锁、读到最新值，所以不会丢减；用「读出来再写回」的写法才会丢。

<details class="pt" markdown="1"><summary>追问</summary>

- **减到负数怎么办？** 说明有重复的减或者重复的边；加 `CHECK (unmet >= 0)`，让违规的事务失败而不是悄悄漂移。
- **测试怎么覆盖并发？** 单线程的条件更新测试已经覆盖逻辑；真正的并发用两个连接交错执行同一个下游的减法，验证只翻转一次。

</details>
