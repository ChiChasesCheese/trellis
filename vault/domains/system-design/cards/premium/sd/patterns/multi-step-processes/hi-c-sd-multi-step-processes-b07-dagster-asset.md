---
id: hi-c-sd-multi-step-processes-b07-dagster-asset
node: sd.patterns.multi-step-processes.beyond
type: qa
step: 7
tags: [面试题]
---
## Q
**Dagster · asset 是什么，什么时候选它而不是 Airflow**｜面试题 · 必会

面试官：「Dagster 的核心抽象是 asset。它和 Airflow 的 task 差在哪？为什么说它更适合数据产品？」

## A
**一句话：** Airflow 的单位是"一次要执行的任务"，Dagster 的单位是"一份要存在的数据"。asset（资产）是一份逻辑上的数据，比如一张表、一个数据集、一个模型；你声明它由什么算出来，系统由此得到整张血缘（lineage）。

```mermaid
flowchart TD
    A[raw_orders 资产] --> B[daily_sales 资产]
    B --> C[daily_report 资产]
    B --> D[ml_features 资产]
    E[schedule sensor] -->|触发物化| B
```

- **依赖就是血缘：** asset 依赖 asset，依赖关系连成的图就是这条管线的数据血缘。"这张表改了，哪些下游要重算"是对图的查询，不用人记。
- **partition（分区）：** 把数据集按某个维度切片，常见是按天，使处理能增量进行，只跑相关的那一片。类型有按时间窗口（`DailyPartitionsDefinition`）、静态类别、运行时才出现的动态分区、两个维度的组合分区。
- **触发：** schedule 按固定间隔触发；sensor 在事件发生时触发（文件上传、推送）；自动化条件（automation condition）按资产自己和上游的状态决定要不要执行，用不着手写 sensor。
- **回填：** 默认一个回填覆盖 N 个分区，就起 N 个独立 run；把资产的 `backfill_policy` 设成 `single_run`，一个 run 覆盖一段分区，代码要按范围而不是单个键来写。

```python
daily = dg.DailyPartitionsDefinition(start_date="2024-01-01")

@dg.asset(partitions_def=daily)
def daily_sales(context: dg.AssetExecutionContext):
    day = context.partition_time_window.start   # 这次只算这一天，重跑还是这一天
    ...

@dg.asset(partitions_def=daily, deps=[daily_sales])
def daily_report(context: dg.AssetExecutionContext):
    ...                                  # 依赖声明在资产上，不写任务顺序
```

**什么时候选它：** 管线的产出是一批要被别人消费的数据，关心的问题是"这份数据是不是最新、缺哪几天、改了上游要重算谁"。任务本身是一个个互相无关的动作，或者要跑几天的有状态流程，就不是它的场景。

**Staff 层：**
- 日分区在那一天结束后才出现：`start_date` 2024-01-01、时间点在 01-31 零点时，分区是 01-01 到 01-30 共 30 个。回填一个月和 Airflow 的区间语义一致：区间走完才算。
- 默认回填 30 个分区 = 30 个 run，每个 run 起进程有固定开销；每片很小就用 `single_run`，每片很大、要隔离失败就保持默认。
- 取舍：asset 模型让"缺什么、旧了什么"可以直接回答，代价是任务型工作（发通知、清理）要硬套成资产，别扭；这类事仍然是 schedule 加任务的场景。

<details class="pt" markdown="1"><summary>追问</summary>

- **和 Airflow 的 catchup 怎么对应？** 两边都把"补过去的区间"变成逐区间的 run；Dagster 的分区属于资产本身，回填时写的是"哪些分区"，不是"哪些日期的任务"。
- **动态分区什么时候用？** 分区的集合在运行前不知道，比如每个新上线的租户一个分区。

</details>
