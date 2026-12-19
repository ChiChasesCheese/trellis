---
id: hi-c-sd-multi-step-processes-b05-airflow-rerunnable-task
node: sd.patterns.multi-step-processes.beyond
type: qa
step: 5
tags: [面试题]
---
## Q
**Airflow · 任务为什么要像事务一样可重跑**｜面试题 · 必会

面试官：「Airflow 的任务失败会重试，你也可以手动清掉重跑一整个月。怎么写任务，重跑才不会把数据弄乱？」

## A
**一句话：** 把任务当数据库事务：同一次运行，不管跑几遍，结果都一样。办法是三条：只处理这次运行负责的那一段数据（由逻辑日期推出），写入用 upsert，任务里不读墙钟。

先分清两个时间。Airflow 给每个 run 一个 **logical date**（逻辑日期，等于这个 run 数据区间的开始 `data_interval_start`），它不是任务实际执行的时刻。用数据区间的调度，run 在区间**结束之后**才创建：负责 01-01 这一天的 run，要等到 01-02 零点之后才开始，它的逻辑日期仍是 01-01。

```mermaid
flowchart TD
    A[数据区间 01-01 整天] --> B[01-02 零点区间结束]
    B --> C[run 逻辑日期 01-01]
    C --> D[任务读 01-01 的分区]
    D --> E[重跑读的还是 01-01]
```

| 写法 | 重跑 3 次后 | 为什么 |
|---|---|---|
| `datetime.now()` 算日期 | 每次读到不同的天 | 墙钟随重跑时刻变 |
| 读"最新可用的数据" | 数据已被后来的写入改过 | 输入不固定 |
| `insert` | 同一天有 3 行 | 重复写入 |
| 读区间开始，`upsert` | 同一天 1 行 | 同一个键覆盖自己 |

```python
def load(start):                       # start 来自 data_interval_start，不是 now()
    db.execute("insert into daily_total values (?, ?) "
               "on conflict(day) do update set amount = excluded.amount",
               (start.isoformat(), compute(start)))
# 同一天重跑 3 次：insert 版 3 行，upsert 版 1 行
# 回填 30 天后整批再跑一遍：仍是 30 行
```

**Staff 层：**
- 只有墙钟能出错的地方才允许用它：日志时间戳可以，决定"读哪一天"不行。官方的说法也是：别在任务里读"最新可用的数据"，按分区读写。
- 清除（clear）一个任务实例，是把它的状态置空让调度器重跑；回填是对一段历史区间各创建一个 run。两者都靠任务可重跑；任务不幂等，回填一个月就是把这个月的 bug 放大三十倍。
- 幂等只管自己的存储：任务里的外部副作用（发邮件、扣款）要由下游的幂等键保护，upsert 管不到。
- 度量：对一个区间故意重跑一次，结果表的行数和校验和不变，才算过关。

<details class="pt" markdown="1"><summary>追问</summary>

- **手动触发的 run 逻辑日期是什么？** 手动 run 的数据区间可能和逻辑日期不一致，代码里要显式用逻辑日期，不要假设两者一致。
- **任务失败一半，写了半张表怎么办？** 写临时分区或临时表，最后一步原子地换入；或者整段在一个事务里。

</details>
