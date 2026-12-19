---
id: problems-backend-drills-sqlite-lease-claim
node: problems.backend-drills.idempotency-lease
type: qa
step: 3
---
## Q
在没有 `SKIP LOCKED` 的 SQLite 上实现租约队列：worker 领任务、续租、租约过期后任务可被重新领取，写结果要带围栏令牌。领任务的 SQL 怎么写，为什么一条语句就够？测试怎么证明？

## A
**一条 `UPDATE ... WHERE id = (SELECT ... LIMIT 1) RETURNING` 同时完成选行和改行；令牌每领一次加一，写结果时只认最新的令牌。**

```python
def claim(db, now, ttl):
    return db.execute(                          # 选行和改行是同一条语句：中间没有别的写入者
        "update jobs set token = token + 1, lease_until = ?1 + ?2 "
        "where id = (select id from jobs where state = 'todo' and lease_until <= ?1 "
        "            order by id limit 1) returning id, token", (now, ttl)).fetchone()

def heartbeat(db, job, token, now, ttl):        # 只有持有最新令牌、且未过期的 worker 能续
    return db.execute("update jobs set lease_until = ?1 + ?2 where id = ?3 and token = ?4 "
                      "and state = 'todo' and lease_until > ?1", (now, ttl, job, token)).rowcount == 1

def finish(db, job, token, result):             # 令牌不是最新的，就一行也改不到
    return db.execute("update jobs set state = 'done', result = ? where id = ? and token = ? "
                      "and state = 'todo'", (result, job, token)).rowcount == 1
```

- **为什么一条语句够**：SQLite 同一时刻只有一个写入者。`UPDATE` 开始时就拿到写锁，子查询看到的就是更新时的状态，两个连接不会选中同一行。分成"先 `SELECT`、再 `UPDATE`"两条语句，两个 worker 可能读到同一行都去改它；用 `BEGIN` 先读后写则要把读锁升级成写锁，两边撞上会得到 `SQLITE_BUSY`
- **`RETURNING` 需要 SQLite 3.35 以上**；更老的版本只能在 `BEGIN IMMEDIATE` 事务里先选后改
- **过期就是条件的一部分**：`lease_until <= now` 的行也满足 `todo`，所以过期的任务会被下一次 `claim` 领走，令牌从 1 变 2
- 时间由参数传入，不读系统时钟，测试里拨 `now` 就能过期

四个测试：4 个线程各开一个连接领 40 个任务，领到的 id 不重不漏；租约内再领返回 `None`，过期后重新领一次，令牌是 2，再领还是 `None`；旧令牌的 `finish` 返回 `False`、新令牌返回 `True`，结果是新的；过期之后 `heartbeat` 返回 `False`。

**坑：** `finish` 里漏掉 `token = ?`。旧 worker 在租约过期、任务被别人领走之后才回来，会覆盖新 worker 的结果。围栏只管本表的写；任务产生的外部副作用，仍要靠下游的幂等键。

<details class="pt" markdown="1"><summary>追问</summary>

- 换成 Postgres 要改什么？子查询加 `FOR UPDATE SKIP LOCKED`，因为 Postgres 的并发写入者不止一个，行锁要跳过别人已锁的行
- 长任务怎么办？worker 在有进展时调 `heartbeat`；心跳停了，租约自己过期，不需要任何人去"发现"它死了

</details>

**知识点：** 租约（Lease）、围栏令牌（Fencing Token）、原子条件更新（Atomic Update）
