---
id: problems-backend-drills-cron-fire-once
node: problems.backend-drills.cron-fire-once
type: qa
step: 1
---
## Q
实现 cron 触发：多个调度实例轮询到期的工作流，每个 `(workflow, scheduled_for)` 只能产生一个 run，实例停机一小时后要按策略补跑（全部、只补最新、跳过）。用 SQLite 怎么写，先写哪些测试，最容易错在哪？

## A
**同一个事务里做两件事：按唯一键插 run，再推进 `next_fire_at`。唯一键保证两个实例不会各建一个，事务保证崩溃时两件事一起不发生。**

```python
def tick(db, now, crash=False):
    db.execute("begin immediate")                # 一个事务：建 run 和推进 next_fire_at 一起成败
    try:
        for wf, every, nxt, missed in db.execute(
                "select id, every, next_fire_at, missed from wf where next_fire_at <= ?", (now,)).fetchall():
            due = list(range(nxt, now + 1, every))          # 每个错过的时刻各有自己的 scheduled_for
            if missed == "latest": due = due[-1:]
            if missed == "skip": due = []
            for t in due:                                    # 唯一键：第二个实例插不进去
                db.execute("insert or ignore into runs values (?, ?)", (wf, t))
            if crash: raise RuntimeError("crash before commit")
            db.execute("update wf set next_fire_at = ? where id = ?",
                       (nxt + ((now - nxt) // every + 1) * every, wf))   # 从计划时刻往后数，不从"现在"数
        db.execute("commit")
    except BaseException:
        db.execute("rollback"); raise
```

四个测试：

| 测试 | 断言 |
|---|---|
| 两个实例 | 两个线程各开连接，同时 `tick`，`runs` 只有一行 |
| 停机一小时 | 每 5 分钟一次，`next_fire_at` 是 10:00，现在 11:00：全部策略 13 行（10:00 到 11:00 含两端），最新 1 行，跳过 0 行 |
| 重复调用 | 同一个 `now` 再 `tick`，行数不变，`next_fire_at` 已是 11:05 |
| 崩溃 | 事务内抛错：`runs` 为空，`next_fire_at` 没动；重试后建一行，再调用仍是一行 |

补跑的每一行带自己的 `scheduled_for`：只补最新的那一行是 11:00，不是"现在"，它处理的数据区间才是对的。

**坑：** 把推进 `next_fire_at` 放在事务之外，单独先提交。中间一崩，`next_fire_at` 已经走了，那个时刻的 run 永远丢了。放进同一个事务，崩溃时两件事一起回滚；唯一键再挡住两个实例的重复，不丢也不重复。

- **`begin immediate`**：一开始就拿写锁，两个实例串行进入，后一个看到的 `next_fire_at` 已经推进，根本没有到期的行；唯一键是第二道保险
- **下一个时刻从计划时刻往后数**：从"现在"数会让每次延迟都累积成时间漂移

<details class="pt" markdown="1"><summary>追问</summary>

- 换成 Postgres 呢？到期行用 `FOR UPDATE SKIP LOCKED` 领，实例之间不再串行；唯一键和同事务推进不变
- 全部补跑停机一周会怎样？一周的 5 分钟一次是 2,016 个 run 同时出现，补跑要限速，不能一次全部放出

</details>

**知识点：** 事务边界（Transaction Boundaries）、唯一键去重（Unique Constraint）、错过策略（Misfire Policy）
