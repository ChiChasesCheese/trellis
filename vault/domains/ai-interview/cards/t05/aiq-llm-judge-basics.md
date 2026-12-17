---
id: aiq-llm-judge-basics
node: t05.llm-as-judge-bias
type: qa
step: 1
tags: [面试题, aiei::5.11]
---
## Q
**LLM-as-judge · 原理**｜面试题 · 必会

LLM-as-judge 是怎么工作的？有哪几种打分协议？为什么能替代一部分人评？

## A
**一句话：** 用一个强模型按 rubric（评分标准）给回答打分，没有参考答案也行。两种协议：pairwise 比较两个回答哪个好；pointwise 给单个回答打分。Pairwise 更稳，因为相对判断比绝对打分容易。

```mermaid
flowchart TD
  A[用户 prompt] --> D[Judge 模型]
  B[回答 A] --> D
  C[回答 B] --> D
  R[Rubric] --> D
  D --> E[理由]
  E --> F[裁决 A 或 B]
```

- **Rubric** 写清维度（正确性、相关、完整、清晰、安全、格式）和每个分值的含义。
- 让 judge **先写理由再给结论**，结论更一致，也方便审计。
- 为什么能用：Zheng 等人（MT-Bench 与 Chatbot Arena 研究）发现 GPT-4 和人类在 pairwise 偏好上的一致率超过 80%（剔除平局时），与人类之间互相的一致率相当；带上平局一起算，一致率明显更低。judge 的单次成本比人评低得多。

**这个 80% 说明什么：** 说明 judge **像人**，不说明它**对**。如果人类共享某种偏见（偏爱长回答），judge 会继承它。

**Staff 层：**
- Pointwise 分数容易挤在 4–5 分一端，区分度低；需要拿 anchor 示例（各分值的样例回答）校准，或改用 pairwise 加胜率。
- 成本：n 个候选两两比较是 n(n−1)/2 次，再加上换位置重跑就翻倍；候选多时用 pointwise 初筛，或只和基线比。
- Judge 是模型，版本更新会改变评分尺度：**固定 judge 版本**，换版本时对同一批旧输出重打分，否则趋势图里的跳变分不清是产品变了还是尺子变了。
- 有可确定的答案时（数学、代码、结构化抽取）别用 judge，用程序判。
