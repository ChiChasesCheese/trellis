---
id: ind-hd-ladder
node: human-data.ladder
type: qa
step: 1
---
## Q
**买方买什么 · 八层产品阶梯**｜面试题 · 必会

数据厂商的客户（AI 实验室）到底在买什么？这八年里买的东西怎么一层层变了？

## A
**一句话：** 买的东西从「人打的标签」变成「带判分器的任务」；每上一层，做判断的人更少，程序更多。

```mermaid
flowchart TD
  A[通用标注] --> B[SFT 示范]
  B --> C[RLHF 偏好]
  C --> D[专家标注]
  D --> E[rubric]
  E --> F[基准]
  F --> G[RL 环境]
  G --> H[企业评测]
```

| 层 | 实验室收到 | 谁供货 | 谁判分 |
|---|---|---|---|
| 通用标注 | 框、情感、排序对（2010s–2022） | Scale、Appen、Toloka、Labelbox | 多数投票；gold question（混进队列的已知答案题） |
| SFT | prompt 加人写的理想回答（2022） | Surge、Scale/Outlier、Turing | 审核员打分 |
| RLHF | 同一题多个回答的人工排序（2022 起） | 同上 | 评分员之间的一致率 |
| 专家 | 医生、律师、博士、银行家写或评（2024 起） | Mercor、Surge、Handshake AI、micro1 | 专家复核 |
| rubric | 每题一份清单，直接当 reward（2025 起） | Surge、Mercor、Snorkel | LLM judge 按清单打分 |
| 基准 | 留出的任务加判分器 | Mercor APEX、Scale SWE-bench Pro、Surge GDP.pdf | 执行测试或 rubric judge |
| 环境 | 模拟工作区加任务加判分器（2025 起） | Mercor（经 Deeptune）、Surge、Mechanize、Prime Intellect、Fleet | 单测、状态 diff、rubric judge |
| 企业评测 | 同样的东西卖给非实验室（2026 起） | Mercor、Snorkel、Scale | 同上 |

**Staff 层：**
- 主线是判分者的迁移：前四层靠「人和人一致」，后四层靠「程序说了算」。所以产品从人时变成一次写好、反复运行的任务和判分器。
- 每层对应不同的质检：标注靠一致率和 gold question，rubric 靠 judge 的校验，环境靠任务有效性审计。说出一层，就该说出它怎么验货。
- 这是产品出现的顺序，不是替代关系：2026 年各层都还在卖。

<details class="pt" markdown="1"><summary>追问</summary>

- **为什么专家层出现在 rubric 之前？** 通用排序做完后，只有专家分得出「对的诊断」和「像样的诊断」；rubric 是把专家的判断固化成清单，所以专家先于 rubric。
- **哪一层单价最高？** 环境：高保真的 Slack 类复刻约 30 万美元，而 Llama 2 一次偏好比较的成本约 3.5 美元（实验室内部数字，时代不同，只作下限参考）。判分器可靠，所以买一次可以反复训练。

</details>
