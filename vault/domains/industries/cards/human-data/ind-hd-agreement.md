---
id: ind-hd-agreement
node: human-data.terms.agreement
type: qa
step: 1
---
## Q
**golden 这个词的两种意思 · 一致性怎么量**｜面试题 · 追问

行业里说「golden task」指什么？标注一致性怎么量？

## A
**一句话：** golden 在众包质检里是「已知答案的题」，在基准里是「专家写的参考答案」；一致性用 kappa 校正偶然一致。

```mermaid
flowchart TD
  A[golden] --> B[众包质检]
  A --> C[基准]
  B --> D[混进队列的已知答案题]
  C --> E[专家写的参考答案]
```

| 用法 | 指什么 | 例 |
|---|---|---|
| 质检 | 混进工人队列、有已知答案的题，用来给工人打分 | Surge 的「hidden quizzes」 |
| 基准 | gold output、gold patch、oracle 解：专家写的参考答案 | APEX 的 gold outputs；Terminal-Bench 的 oracle 脚本 |
| 基准 | gold set：公开的那一小部分 | GDPval 公开 220 题，全集 1,320 题（每个职业 5 题，44 个职业） |

**一致性：** 独立评分者对同一条给出同样标签的程度。Cohen's kappa 校正了两个评分者的偶然一致：kappa = (实际一致 − 偶然一致) ÷ (1 − 偶然一致)。主观目标要先有书面指南。限制：假定名义标签，对基础比例很敏感。

**Staff 层：**
- 一份「golden set」在评测工程里还有第三种意思：带标注的评测集（如一个客服机器人的回归集）；说话前先确认对方指的是哪一种。
- 没有厂商公开过编码任务的评分者一致率。一份宣传材料称一致率在高复杂度任务上「失效」（搜索摘要，低可信），不要引用。
- 质检用的黄金题答错率高，意味着该培训或移除这个工人；基准里的 gold 是答案的来源，错了会污染整个基准。

<details class="pt" markdown="1"><summary>追问</summary>

- **kappa 高就代表标注对吗？** 不代表：两个人可以一致地错；一致性是标注质量的上限，不是正确性的证明。

</details>
