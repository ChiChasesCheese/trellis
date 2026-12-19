---
id: hi-c-sd-multi-step-processes-b08-pick-orchestrator
node: sd.patterns.multi-step-processes.beyond
type: qa
step: 8
tags: [面试题]
---
## Q
**编排选型 · Airflow、Dagster、Temporal、队列加 worker、cron 怎么选**｜面试题 · 必会

面试官：「给你一批新的后台工作，你怎么在 Airflow、Dagster、Temporal、队列加 worker 和 cron 里选？一个已经在跑 Kafka、没有工作流引擎的团队，为什么可能不上 Temporal？」

## A
**一句话：** 先看三件事：一个工作单元跑多久，步骤之间有没有要保存的状态，是定时还是事件触发；再看谁来运维、团队已有什么。工具选错的代价是你得自己把缺的那部分补出来。

```mermaid
flowchart TD
    A[新的后台工作] --> B{跨步骤状态或长等待}
    B -->|是| T[Temporal]
    B -->|否| C{产出是被消费的数据集}
    C -->|是| D[Dagster]
    C -->|否| E{定时批处理加依赖}
    E -->|是| F[Airflow]
    E -->|否| G[队列或 cron]
```

| 工具 | 单位 | 擅长 | 代价 |
|---|---|---|---|
| cron | 一条命令 | 单机、少量、独立的定时 | 没有重试、依赖、可见性 |
| 队列 | 一条消息 | 独立短任务、高吞吐 | 重试、调度、状态要自己建 |
| Airflow | 一个 task | 定时批处理、ETL 的 DAG | 不适合每请求低延迟和长时间有状态流程 |
| Dagster | 一份 asset | 数据产品、分区、血缘 | 任务型动作要硬套成资产 |
| Temporal | 一个 workflow | 长时间、有状态、等人或等事件 | 要运维集群，workflow 代码要确定性 |

六个判据，各自把你推向哪里：

| 判据 | 倾向 |
|---|---|
| 时长 | 秒级单步：队列；分钟到小时的批：Airflow 或 Dagster；几天几月：Temporal |
| 状态 | 步骤之间要记住走到哪、要补偿：Temporal；只传产物：Airflow 或 Dagster |
| 触发 | 按日历：Airflow、Dagster、cron；按事件：队列、sensor、Temporal 的 signal |
| 扇出 | 每秒上万个独立任务：队列；每个任务都写历史的引擎成本高 |
| 运维 | 没有人运维集群：托管服务或 cron 加队列 |
| 现有栈 | 已有 Kafka、数据库：先看它们能否承载 |

**为什么一个团队会不上工作流引擎：**
- 引擎要运维一个集群，还有 workflow 代码的确定性纪律（读当前时间、随机数，以及代码改了而流程还在途，都要小心）
- 现有的事件流已经在承载这些工作：一个已经跑 Kafka 的团队，把状态放在事件日志和自己的表里，加一个消费者就能做，每多一个系统就多一套监控、升级和值班
- 流程简单：几个步骤的任务，引擎的收益小于成本
- 代价是你要自己建重试、延迟、可见性和状态；一个经验信号：自己写到第三个"持久计时器加补偿"时，该重新评估

**Staff 层：**
- 回答里要点出"没有银弹"：选一个，说出它让你付出的代价和你准备怎么付。
- 混用是常态：Airflow 或 Dagster 定时把一批 id 放进队列，worker 处理，少数长流程交给 Temporal。
- 怎么看选错了：自己写的胶水在增长，比如状态表、重试补丁、"卡住的任务"查询越来越多。

<details class="pt" markdown="1"><summary>追问</summary>

- **每天凌晨对 10 个商户做多步结算，要不要 Temporal？** 单步批量用队列加定时；每个商户要从失败的那一步继续，才值得 workflow。

</details>
