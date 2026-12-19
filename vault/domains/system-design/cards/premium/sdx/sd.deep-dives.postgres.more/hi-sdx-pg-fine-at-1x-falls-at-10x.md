---
id: hi-sdx-pg-fine-at-1x-falls-at-10x
node: sd.deep-dives.postgres.more
type: qa
step: 7
---
## Q
**同一条查询，1x 很快，10x 为什么倒了：三个典型故事**｜补充 · PostgreSQL · 追问

面试官：「这条查询上线时 3 ms，数据和流量涨 10 倍后 p99 到了秒级，SQL 一个字没改。你先怀疑什么？每种怀疑怎么证实、怎么修？」

## A
**一句话：** SQL 没变，变的是数据分布、数据量和并发：它们让同一条语句换了计划、溢出内存或排到锁后面。逐个对账，别猜。

```mermaid
flowchart TD
  A[p99 变秒级] --> B{EXPLAIN 对比}
  B -->|行数估错| C[计划翻转]
  B -->|Sort 用磁盘| D[排序溢出]
  B -->|耗时在等待| E[锁等待]
```

| 症状 | 证据 | 修法 |
|---|---|---|
| 计划翻转 | 实际行数远大于估计 | 部分索引、`ANALYZE` |
| 排序溢出 | Sort 用磁盘 | 加索引省掉排序 |
| 锁等待 | 查询在等，不在算 | 缩短事务 |

**故事一：计划翻转。** 查询：`WHERE tenant_id = $1 AND status = 'open' ORDER BY created_at DESC LIMIT 20`，索引 `(tenant_id, created_at)`。planner 沿索引倒着走，边走边过滤 status，凑够 20 行就停。某租户 30% 的行是 open 时，凑够 20 行只要读约 20 / 0.3 ≈ 67 个索引条目。积压清掉后这个租户只有 0.01% 的行是 open，要读 20 / 0.0001 = 200,000 个条目，是原来的 3,000 倍；而且 planner 假设 status 与时间无关，估计时看不出来。证据是 Index Scan 的 `Rows Removed by Filter` 巨大。修：partial index `(tenant_id, created_at) WHERE status = 'open'`，只存 open 行。

**故事二：排序溢出。** 没有索引覆盖 `ORDER BY` 时，planner 先取出结果集再排序。结果集从 1 万行长到 10 万行、每行约 100 字节：排序占用从约 1.5 MB（Sort Method 是 quicksort，Memory）涨到约 10 MB，超过 `work_mem` 默认的 4 MB，Sort 节点变成 external merge，Disk: 10288kB（在 PostgreSQL 16 上实测）。超出的数据按 `work_mem` 大小切成有序的段写盘，再归并（external merge sort），磁盘读写比内存慢得多。修：让索引直接给出顺序；谨慎调大 `work_mem`，它是每个排序或哈希操作各一份，并发一高总内存是倍数。

**故事三：锁等待。** 查询本身 3 ms，但表上有一个跑了 30 秒的事务持着冲突的锁，查询的时间花在等待里；10x 并发下更多请求堆在同一把锁后面。证据是计划里没有慢节点，`pg_stat_activity` 里这些会话在等锁。修：缩短持锁事务，外部调用移出事务，设 `lock_timeout` 与 `idle_in_transaction_session_timeout`。

**易错。**
- 先加内存或加副本：计划翻转加再多资源也没用。
- 在小数据上复现：翻转只在特定的数据分布下发生，要用生产形状的数据。
