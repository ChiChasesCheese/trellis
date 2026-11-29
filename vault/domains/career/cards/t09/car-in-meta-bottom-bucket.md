---
id: car-in-meta-bottom-bucket
node: t09.rating-distributions
type: qa
step: 1
tags: [内幕]
---
## Q
**Bottom-bucket target · Meta 的最低档名额**｜内幕 · B

你在 Meta 一个 200 人的 org 里。年初有几个人已经走了，年中评审来了。经理说「这个周期要放几个人进 below expectations」。已经走的人算不算这个名额？

## A
**结论：** 算，但只算已经通过非遗憾流失离开的人，不是所有离职者。Meta 要求大团队的经理把 15–20% 的人放进最低档，这个比例包含他们。

**数字：**

| 项目 | 2025 年中 | 上一年 |
|---|---|---|
| 最低档（below expectations）比例 | 15–20% | 12–15% |
| 适用对象 | 管理 150 人以上团队的经理 | 同左 |

范围「包含已经通过非遗憾流失（nonregrettable attrition，公司不想挽留的离职）离开的人」；备忘录称年中评审是「做出离职决定的机会」。

```mermaid
flowchart TD
  A["org 最低档<br/>目标 15–20%"] --> B["先扣除已走<br/>的非遗憾流失"]
  B --> C["剩余名额<br/>在留下的人中分"]
  C --> D["校准会定档"]
```

**机制：** 最低档比例是目标，已经被放走的非遗憾流失者先占掉名额，所以他们走得越多，留给在职者的名额越少；一个没人被放走的 org，名额全落在留下的人身上。备忘录只写了「范围包含他们」，名额怎么用是由此推出的。

**怎么用：**
- 评审季前，看自己的 org 今年已经放走了多少人（被算作非遗憾流失的）：放走得多，留下的人被放进最低档的压力可能小。
- 换组时同理：人员稳定、一年没人被放走的 org，名额要从在职者里出。

**边界：** 只对 150 人以上团队的经理有明文；小团队没有公开规则。比例按 2025 年文件，2026 年评分体系已改（见 Checkpoint 卡）。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：Business Insider 转述 Meta 2025 年年中评审内部备忘录（2025-05，团队 150 人以上的经理）；https://www.aol.com/news/meta-start-rating-more-workers-150352928.html

</details>
