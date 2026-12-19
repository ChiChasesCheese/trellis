---
id: hi-sdx-mig-pg-lock-queue
node: more.online-migration-ladder
type: qa
step: 4
---
## Q
**一条很快的 ALTER TABLE 为什么能让整张表卡死：Postgres 的锁队列与 lock_timeout**｜补充 · 在线迁移 · 必会

面试官：「这条 `ALTER TABLE` 平时是毫秒级的。为什么在生产里它会让这张表上所有的查询都卡住？怎么保护自己？」

## A
**一句话：** DDL 要表上最强的锁（ACCESS EXCLUSIVE），它得等所有已有的事务放手；它排在队里等的时候，后面所有想读写这张表的请求都排在它后面。DDL 自己只要毫秒，但它的等待时间会变成整张表的停摆时间。

```mermaid
flowchart TD
  A[长事务持有表锁] --> B[ALTER 请求强锁 排队]
  B --> C[后续 SELECT 排队]
  C --> D[整张表读写停住]
  B -->|lock_timeout 到点| E[ALTER 失败 表恢复]
```

**要点。**
- **为什么最强：** ACCESS EXCLUSIVE 与所有锁模式冲突，连普通 `SELECT`（持 ACCESS SHARE）也冲突；许多形式的 `ALTER TABLE` 都用这一级。锁一直持有到事务结束。
- **队列怎么形成：** 一个 30 秒的事务（比如忘了提交的会话、慢报表）持着 ACCESS SHARE。`ALTER` 来了，与它冲突，开始等。此后新来的 `SELECT` 与排在前面等待的 `ALTER` 冲突，也跟着排队。表上每秒 200 个读请求，ALTER 等 30 秒，就有 200 × 30 = 6,000 个请求被堵在后面。
- **保护一：`lock_timeout`：** 对迁移会话设一个很短的值（Strong Migrations 推荐 10 秒），拿不到锁就让 ALTER 自己失败，表立即恢复，稍后重试，别在高峰时段死等。它只计「等锁」的时间，与 `statement_timeout` 不同；两者都设时 `lock_timeout` 要比 `statement_timeout` 小才有意义。
- **保护二：重试循环：** 迁移脚本捕获锁超时，等几秒再试，直到拿到锁；每次尝试都很短，线上最多卡一个 `lock_timeout`。
- **保护三：先查长事务：** 动手前看有没有长事务（`pg_stat_activity` 里事务开始时间很早的会话），避开它们。
- **PgBouncer 事务级池：** 这类设置要设在数据库用户上，会话级的 `SET` 在事务池里不稳定。

**易错。**
- 以为 DDL 快就安全：危险在等待，不在执行。
- 把 `lock_timeout` 设成几分钟：等于没设。
