---
id: hi-sdx-pg-second-writer-by-level
node: sd.deep-dives.postgres.more
type: qa
step: 3
---
## Q
**同一行被两个事务更新：第二个写者在各隔离级别下怎么办**｜补充 · PostgreSQL · 必会

面试官：「Postgres 里事务 A 和 B 同时更新同一行，A 先拿到行锁。B 在 Read Committed、Repeatable Read、Serializable 下分别发生什么？应用要做什么？」

## A
**一句话：** B 总要先等 A 结束；A 提交之后，Read Committed 的 B 在新行上重新判断条件并继续，Repeatable Read 的 B 失败，Serializable 的 B 也可能失败，失败时应用要重试整个事务。

```mermaid
flowchart TD
  A[A 持有行锁 B 等待] --> B{A 结果}
  B -->|回滚| C[B 继续用原行]
  B -->|提交| D{B 的级别}
  D -->|Read Committed| E[重判 WHERE 继续]
  D -->|Repeatable Read| F[40001 重试]
  D -->|Serializable| G[40001 或唯一冲突]
```

| 级别 | B 的结果 | 应用 |
|---|---|---|
| RC | 在更新后的行上重判 WHERE | 不用重试 |
| RR | 报 could not serialize access due to concurrent update | 重试整个事务 |
| SER | 40001，或唯一约束违反 | 重试整个事务 |

**要点。**
- **Read Committed：** 每条语句一个新快照。A 提交后，B 对更新后的行重判 WHERE；A 若删掉了这行，B 直接忽略它。所以 `UPDATE wallet SET bal = bal - 50 WHERE bal >= 50` 第二个人可能更新 0 行，而不是把余额扣成负数。
- **Repeatable Read：** 事务内一个快照，不能修改快照之后被别人改过的行，因此 B 失败；手册要求「中止当前事务，从头重试」。
- **Serializable：** 在 RR 之上追踪读写依赖，可能因 40001 失败；手册还指出，即使你先检查了键不存在再插入，重叠的 Serializable 事务也可能报唯一约束违反，而串行执行不会出现。这类错误也要当作可重试。
- **重试循环：** 有上限，每次从头读，事务里不做外部副作用（发邮件、调供应商）。

**面试里这样说。** 「默认的 Read Committed 下我写条件更新，让第二个写者在新行上重判；升到 Repeatable Read 或 Serializable 我一定带重试循环，因为 40001 和 Serializable 下的唯一冲突都是正常结果。」

**易错。**
- 把 Read Committed 的等待当成报错处理：它不会报错，只会在新值上继续。
- 重试时复用上一次读到的值：必须重新读。
