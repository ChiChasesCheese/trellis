---
id: hi-sdx-pg-claim-query-scale
node: sd.deep-dives.postgres.more
type: qa
step: 4
---
## Q
**认领语句扛得住吗：partial index 与 NOWAIT 对 SKIP LOCKED**｜补充 · PostgreSQL · 追问

面试官：「任务表里 99% 是已完成的行，你的 `WHERE status='queued' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED` 还能跑得快吗？不想让 worker 跳过，而是立刻知道拿不到锁，怎么写？」

## A
**一句话：** 给 queued 的行建 partial index，扫描只走待办行；要「拿不到就报错」用 `NOWAIT`，要「跳过去拿别的」用 `SKIP LOCKED`。

```mermaid
flowchart TD
  A[1000 万行 1% 待办] --> B{有 partial index}
  B -->|没有| C[扫全表或大索引]
  B -->|有| D[只扫待办行]
  D --> E[取第一个未锁行]
```

**要点。**
- **为什么会慢：** 完成的行越积越多，`status='queued'` 只占很小一部分；没有合适的索引时，每次认领都要从大量已完成的行里过滤。
- **partial index：** `CREATE INDEX jobs_queued_idx ON jobs (id) WHERE status = 'queued';` 索引里只有待办行，行完成后离开索引，大小跟待办量成正比，不跟历史总量成正比。查询的 WHERE 必须能推出索引的 WHERE，planner 才会用。
- **和租约回收的冲突：** 认领条件放宽成「queued 或租约已过期」后，WHERE 推不出 `status='queued'`，partial index 用不上；把过期回收放进单独的低频语句，认领语句保持只扫 queued。
- **代价：** 每次状态变化都会更新索引；已完成行的索引条目要靠清理回收。
- **SKIP LOCKED：** 被别人锁住的行直接跳过，适合多个消费者抢队列；官方手册说它的视图不一致，不适合一般用途。
- **NOWAIT：** 目标行拿不到锁就立刻报错，不等待也不跳过，适合「这一行就是要它，忙就让调用方决定」。
- **锁的范围：** 两者只作用于行锁，表级的 ROW SHARE 锁仍照常获取。

<details class="pt" markdown="1"><summary>追问</summary>

- **用 `LIMIT 1` 一次领一个，吞吐不够？** 批量领 `LIMIT 50`，批量处理，减少往返。
- **队列该上 Kafka 了吗？** 中等吞吐用这张表就够；吞吐很高或要多个独立消费者重放时再换。
</details>
