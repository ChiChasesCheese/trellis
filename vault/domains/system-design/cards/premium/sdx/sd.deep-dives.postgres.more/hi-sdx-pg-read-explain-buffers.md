---
id: hi-sdx-pg-read-explain-buffers
node: sd.deep-dives.postgres.more
type: qa
step: 6
---
## Q
**怎么读一份 Postgres 执行计划：节点、loops 和 BUFFERS**｜补充 · PostgreSQL · 必会

面试官：「给你一份 `EXPLAIN (ANALYZE, BUFFERS)` 的输出，你按什么顺序读？Nested Loop 下面的 `loops=10` 是什么意思？buffers 的 hit 和 read 说明什么？」

## A
**一句话：** 先看估计行数和实际行数差多少，再找耗时最大的节点，最后用 `loops` 把单次耗时乘成总耗时，用 buffers 判断它是在内存里还是在读盘。

**一行里的字段：** `cost=启动..总计`（估计成本，单位不是毫秒）、`rows`（这个节点每次执行吐出的行数，`loops` 大于 1 时是平均值，不是扫描的行数）、`actual time=启动..总计`（毫秒，每次执行的平均值）、`loops`（执行了几次）。总耗时 = actual time × loops。

**一份缩写过的计划**（Postgres 手册的示例，数字照原样）：

```
Nested Loop  (actual time=0.017..0.051 rows=10 loops=1)
  Buffers: shared hit=36 read=6
  -> Bitmap Heap Scan on tenk1 t1  (actual time=0.009..0.017 rows=10 loops=1)
       Buffers: shared hit=3 read=5 written=4
  -> Index Scan using tenk2_unique2 on tenk2 t2
       (actual time=0.003..0.003 rows=1 loops=10)
       Buffers: shared hit=24 read=6
```

```mermaid
flowchart TD
  A[Nested Loop] --> B[外表 Bitmap Scan]
  A --> C[内表 Index Scan]
  B --> D[吐出 10 行]
  D --> E[内表执行 10 次]
```

**读法。**
- **loops：** 内表 Index Scan 每次 0.003 ms，`loops=10`，合计 0.03 ms。外表吐出的行数就是内表的执行次数，外表一膨胀，这里线性放大。
- **节点类型：** Seq Scan 读整张表；Index Scan 按索引顺序取行；Bitmap Heap Scan 先用索引收集行位置、按物理顺序读表，适合中等选择性；Hash Join 先把一边建成内存哈希表再探测；Nested Loop 对外表每一行跑一次内表。
- **BUFFERS：** `shared hit` 是在共享缓冲区命中的页数，`read` 是从缓冲区之外（操作系统缓存或磁盘）取的页数；每个节点的数字包含它的子节点，所以父节点是子节点的和再加自己。read 占比高，说明这条查询靠缓存撑着，数据一变大就会变慢。
- **Sort 节点：** 带 `Sort Method`；内存里排是 quicksort 加 `Memory`，溢到磁盘会显示磁盘方式和 `Disk` 大小。
- **看哪里：** 手册说主要看估计行数和实际行数是否接近；差几个数量级，说明统计信息过期或分布不均，计划是按错的行数选的。

**易错。**
- 把 `actual time` 当总耗时：忘了乘 `loops`。
- 只跑 `EXPLAIN`：它只是估计，不执行；要真实行数和耗时必须 `ANALYZE`，而它会真的执行语句，对写语句要放进事务回滚。
