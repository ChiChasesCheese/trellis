---
id: hi-sdx-pg-claim-two-workers-answer
node: sd.deep-dives.postgres.more
type: qa
step: 2
---
## Q
**两个 worker 抢同一个任务：完整答法**｜补充 · PostgreSQL · 必会

面试官：「任务存在一张 Postgres 表里，两个 worker 同时来领任务。给我看能挡住重复领取的 SQL，并说清它在并发下为什么对。」

## A
**一句话：** 让数据库当裁判：一条语句里「选行 + 加锁 + 改状态」，用 `FOR UPDATE SKIP LOCKED` 让并发的 worker 各拿不同的行；先 SELECT 再 UPDATE 的两步写法一定有竞态。

**按这个顺序讲：**
1. **错的写法：** `SELECT` 出一个 queued 任务，应用里判断，再 `UPDATE`。两个 worker 在 UPDATE 之前都读到同一行，都认为自己抢到了。
2. **认领语句：**

```sql
UPDATE jobs
SET status = 'running', owner = $1,
    lease_until = now() + interval '60 seconds',
    attempt = attempt + 1
WHERE id = (
  SELECT id FROM jobs
  WHERE status = 'queued'
  ORDER BY id LIMIT 1
  FOR UPDATE SKIP LOCKED)
RETURNING id, attempt;
```

3. **为什么对：** 子查询给选中的行加行锁；另一个 worker 同时执行时 `SKIP LOCKED` 跳过被锁的行，拿下一行，不等待。返回 0 行就是暂时没活。
4. **崩溃怎么办：** 行上有 `lease_until`；worker 崩了，租约过期后认领条件放宽到「queued 或租约已过期」，任务自然被别人捡走。
5. **迟到的旧 worker：** `attempt` 每次认领加一，写结果时带 `WHERE id = $1 AND attempt = $2`，旧的写不进去（fencing token，围栏令牌）。
6. **不用锁的变体：** 单条 `UPDATE ... WHERE id = $1 AND status = 'queued'`，看影响行数是 1 还是 0；行数就是裁决。
7. **要说的限制：** 官方手册说 `SKIP LOCKED` 给出的是「不一致的视图」，只适合队列这类表，不适合一般查询；它也不保证严格按 id 顺序出队。

```mermaid
flowchart TD
  A[Worker A 认领] --> C[子查询锁住行 1]
  B[Worker B 认领] --> D[跳过行 1 锁行 2]
  C --> E[A 拿到行 1]
  D --> F[B 拿到行 2]
  E --> G[各自 RETURNING]
  F --> G
```

<details class="pt" markdown="1"><summary>追问</summary>

- **一个任务要锁多行？** 所有事务按固定顺序（比如 id 升序）加锁，否则 A 先锁 1 再锁 2、B 先锁 2 再锁 1 会死锁。
- **Read Committed 下两个人更新同一行？** 第二个等第一个提交，然后拿更新后的行重新判断 WHERE。
- **MySQL InnoDB 一样吗？** 同名级别行为不同，先说清是哪个引擎；写 `n = n + 1`，不要读出来再写绝对值。
- **丢失更新和写偏斜？** 行锁和原子更新挡住前者；后者要锁一个前提行或上 Serializable。
</details>
