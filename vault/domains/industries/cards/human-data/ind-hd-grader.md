---
id: ind-hd-grader
node: human-data.terms.grader
type: qa
step: 1
---
## Q
**判分器 · verifier、grader、rubric、oracle**｜面试题 · 必会

verifier 和 grader 有区别吗？rubric 是什么？oracle 又是什么？

## A
**一句话：** verifier 和 grader 基本同义，确定性检查多用 verifier；rubric 是 LLM 判分的清单；oracle 是证明任务可解的参考解；judge 本身也要先验证。

| 词 | 是什么 | 例 |
|---|---|---|
| verifier / grader | 把一次尝试变成分数的程序或模型 | 单测、状态 diff |
| rubric | 每题一份检查清单，LLM judge 或人按条打分，分数当 reward | APEX-Agents 每题 1–10 条，平均 4.06 条，每条是一句自包含的真假陈述 |
| oracle | 让所有测试通过的参考脚本，提交任务时自动跑一遍证明可解 | Terminal-Bench |
| judge | 执行 rubric 的 LLM | 给 rubric 逐条打分的 LLM，自己也要先验证 |

**两类判分：** 执行类看测试通过与否；rubric 类由 LLM 逐条判真假。Rubrics-as-Rewards 报告在 HealthBench 上比 Likert 评分的 judge 奖励高出至多 31%。

**judge 的验证示例（APEX-Agents，arXiv v3，2026-02）：** 在 60 个任务、249 条标准上对照人工标注，准确率 98.5%，假阴性 1.9%，假阳性 1.3%。judge 看到的是 prompt、agent 的输出、改动日志和这一条标准，看不到整条轨迹。

**Staff 层：**
- 假阴性（对的被判错）会让模型学到「别这样写」，所以要把比率乘上规模：若把 1.9% 当作误拒率，每十万次判分约 1,900 次误拒（示意）。
- judge 看不到轨迹有利有弊（推理）：不会被冗长的过程带偏，但也发现不了在过程中作弊；要抓作弊得另配轨迹检查。
- 先验证再用：没有拿人工标注校准过的 judge，分数没有意义。

<details class="pt" markdown="1"><summary>追问</summary>

- **rubric 为什么比 Likert 好？** 清单把一个模糊的分数拆成若干可判真假的小问题，judge 更稳；那个 31% 是 HealthBench 上的一次结果，别外推。

</details>
