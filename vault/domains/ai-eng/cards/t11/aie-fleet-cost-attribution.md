---
id: aie-fleet-cost-attribution
node: t11.multi-tenant-quota-budget-cost-attribution
type: qa
step: 7
tags: [面试题]
---
## Q
**Cost attribution · 成千上万个容器经 gateway 调模型，花费怎么算到客户、项目、batch、任务**｜面试题 · 必会

面试官：「几千个容器同时通过一个 LLM gateway 调模型。老板要看每个客户、每个项目、每个 batch、每个任务花了多少。你怎么做？」

## A
**一句话：** 在 gateway 记每次调用（因为调用都经过它），带上一套固定层级的标签；用量事件只追加、按 call id 幂等入库；成本用事件发生时有效的价格表现算；失败、重试、放弃的调用算在这次运行头上，容器的等待和运行时间单独记一条线。

**标签层级，一列一层：** tenant → project → batch → task → trial（同一任务的一次独立运行）→ attempt。层级要和调度器给作业分层的方式一致（一家数据公司 2026-09 公开的调度器，优先级就是 account → project → batch 逐层继承），这样一条用量事件能直接 join 到作业，不用靠猜。标签由 gateway 强制要求，缺任何一列就拒绝。

**一条用量事件：**

| 字段 | 内容 |
|---|---|
| 身份 | `call_id`（去重键）、tenant 到 attempt 六列 |
| 用量 | model、fresh input、cache read、cache write、output token |
| 结果 | status（ok、timeout、error）、latency |
| 容器线 | 另一张表：container 的等待秒数和运行秒数，同样带标签 |

**价格表一行四个价：** fresh input、cache read、cache write、output，每行带生效日期。成本用事件自己的时间去查当时有效的那一行，晚到的事件得到同样的答案；具体价格去供应商价格页读，不写死在代码里。

```mermaid
flowchart TD
  A[容器] --> B[gateway 记事件]
  B --> C[只追加事件表]
  C -->|按 call id 去重| D[按事件时间查价]
  D --> E[rollup]
  E --> F[按 batch 汇总]
  G[容器秒数表] --> F
```

**一个 batch 的汇总**（价格是假设的单位：fresh 100、cache read 10、cache write 125、output 500，每百万 token）：

```sql
select e.batch,
  sum(e.in_tok*p.fresh + e.cache_read*p.cread
    + e.cache_write*p.cwrite + e.out_tok*p.out)/1e6 as units,
  sum(case when e.status != 'ok'               -- 失败和放弃的调用也花钱
      then e.in_tok*p.fresh + e.cache_read*p.cread
         + e.cache_write*p.cwrite + e.out_tok*p.out else 0 end)/1e6 as waste,
  count(distinct case when e.status = 'ok' then e.task end) as done
from usage_event e join price p on p.model = e.model
 and p.effective_from = (select max(effective_from) from price
      where model = e.model and effective_from <= e.ts)   -- 事件当时的价格
group by e.batch;
```

3 条事件：任务 t1 一次成功（输入 1 万、输出 1,000、cache read 4 万 = 1.9 单位）；任务 t2 第一次超时（输入 1 万，客户端放弃前已生成 800 输出 = 1.4 单位），第二次成功（1.9 单位）。batch 总成本 5.2，其中 waste 1.4（27%），完成 2 个任务，每个完成任务 2.6，不是只看成功调用的 1.9。

**Staff 层：**
- 超时放弃的调用照样计费：provider 通常已经按输入和已生成的输出计了费。只统计成功响应，成本会系统性偏低。
- rollup 是批处理，会滞后；硬上限要靠 gateway 里近实时的计数器执行，不能靠 rollup，否则失控的 batch 在 rollup 追上之前已经越过上限。
- 对账两条线：gateway 事件对 provider 账单，gateway 事件对引擎自己的日志。缺口就是丢了事件。
- rollup 是派生数据：晚到或重复的事件触发重算那个周期，不手改；价格更正写成调整行，不悄悄改历史。

<details class="pt" markdown="1"><summary>追问</summary>

- **容器的成本怎么摊？** 容器秒数按同样的标签记，不并进模型成本。一次运行的成本 = 模型调用 + 容器等待 + 容器运行，三项分开才看得出是模型贵还是在排队。
- **缓存命中率掉了，在哪看出来？** 同一个 batch 的 cache read 占输入的比例下降，同时 fresh input 的成本上升。
- **标签丢了怎么办？** 进「未归属」行并报警；这一行不该长期非零。

</details>
