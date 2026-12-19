---
id: hi-c-sd-multi-step-processes-b06-airflow-parse-xcom-catchup
node: sd.patterns.multi-step-processes.beyond
type: qa
step: 6
tags: [面试题]
---
## Q
**Airflow · DAG 文件里不能放什么，XCom 传多大，catchup 和 backfill 差在哪**｜面试题 · 必会

面试官：「一个团队的 Airflow 调度器越来越慢，DAG 文件只有几百行。你先查什么？他们把整月结果存进 XCom，还开了 catchup，各会出什么事？」

## A
**一句话：** 调度器反复解析 DAG 文件，文件顶层的每一行都在解析时执行，所以顶层只能声明任务和依赖；任务之间只传小消息，大数据传路径；catchup 把"错过的每个区间"变成一批同时出现的 run。

```mermaid
flowchart TD
    A[调度器周期性解析 DAG 文件] --> B[执行文件顶层代码]
    B --> C{顶层有库或网络调用}
    C -->|有| D[每次解析都付一次]
    C -->|没有| E[只构造任务对象]
```

**顶层代码。** 官方的规则：顶层只创建算子（operator）和定义依赖，不做数据库访问、重计算和网络操作。解析按最小间隔反复进行，成本是倍数关系：100 个 DAG 文件，每个顶层有一次 0.5 秒的查询，一轮解析累计多花 50 秒（解析可以多进程并行，但这是白白占用的 CPU 和延迟）。同理，顶层 `Variable.get()` 每次解析发一次请求，改用模板（`{{ var.value.name }}`）推迟到任务执行时读；重型 import 放进用到它的函数里。

**XCom 与任务间数据。**

| 数据 | 怎么传 | 原因 |
|---|---|---|
| 一个 id、一个计数 | XCom | 默认存在元数据库里，要小 |
| 一张表、一批文件 | 写到 S3 或 HDFS，XCom 传路径 | 元数据库不是对象存储 |
| 本地文件 | 不要 | 下游任务可能跑在另一台机器上 |
| 密码、token | Connections，按 id 引用 | 不写进任务 |

**catchup 与 backfill。** catchup 默认关：`start_date` 在过去、调度器首次拾起时，只为最近一个区间建一个 run。开启后，每个还没跑过的区间各建一个 run：日调度、`start_date` 在 30 天前，一上来就是 30 个 run，同时压给下游。backfill 是另一件事：主动对一段历史区间重跑，命令 `airflow backfill create` 对起止日期内每个区间各建一个 run，可以限制同时运行的 run 数（官方示例是 3）。

**Staff 层：**
- 同时 30 个 run 的风险不在 Airflow，在下游：这和任何调度器的补跑一样，上限应由下游容量决定，而不是由调度器能开多少决定。例子：下游每秒最多 5 次写入，每个 run 写 10 次；30 个 run 同时到，是 30 × 10 = 300 次写入，排队 300 ÷ 5 = 60 秒，超时重试再叠上去。
- 排查慢调度器：先看单个 DAG 文件的解析耗时，再看顶层有没有库调用，最后才看执行器容量。
- XCom 里装整张表的症状：元数据库膨胀，每次读写变慢，调度器和 web 一起卡。

<details class="pt" markdown="1"><summary>追问</summary>

- **想重跑一个已完成的任务？** 清除它的状态（可以连带上下游、失败的），调度器会重新排它。
- **`start_date` 很早、catchup 关着，历史数据怎么补？** 调度器只建最近一个区间的 run；历史要靠 backfill 主动补，并且任务必须可重跑。

</details>
