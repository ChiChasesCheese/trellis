---
id: aiq-benchmark-landscape
node: t05.capability-benchmarks
type: qa
step: 1
tags: [面试题, aiei::5.5]
---
## Q
**Benchmark 全景 · 现在用什么区分模型**｜面试题 · 必会

说一下主流 benchmark 的版图。今天哪些还能区分前沿模型，哪些已经饱和？

## A
**一句话：** 按能力分四簇：知识与推理、数学、代码、聚合榜单。旧的一批（MMLU、HellaSwag、ARC、GSM8K（小学应用题））前沿模型已接近满分，区分度不断转移到更难的新题：MMLU-Pro、竞赛级数学、agentic 的 SWE-bench（修真实代码库 issue）类，以及人类偏好榜。每一代 benchmark 都在被追平。

```mermaid
flowchart TD
  A[Benchmark] --> B[知识与推理]
  A --> C[数学]
  A --> D[代码]
  A --> E[聚合与偏好]
  B --> B1[MMLU GPQA]
  C --> C1[GSM8K MATH]
  D --> D1[HumanEval 等]
  E --> E1[HELM Arena]
```

| 簇 | 例子 | 状态 |
|---|---|---|
| 知识 | MMLU：57 科 4 选 1 | 前沿超过 90%，已饱和 |
| 知识 | MMLU-Pro：10 选 1、更难干扰项 | 仍有区分度 |
| 常识 | HellaSwag、ARC、WinoGrande | 饱和 |
| 专家 | GPQA：专家出题，非专家约 34% | 前沿已很高，在饱和 |
| 数学 | GSM8K 小学应用题 | 饱和 |
| 数学 | MATH 竞赛题 | 推理模型已接近饱和 |
| 代码 | HumanEval、MBPP 函数级 | 接近饱和 |
| 代码 | SWE-bench 真实 issue | 曾是主要区分点，在饱和 |

**GPQA 的设计：** 题目请领域博士级专家写，另有专家验证，而技能熟练的非专家即使不限时上网搜也只有约 34%（4 选 1 的瞎猜是 25%）。设计时靠检索或浅层记忆很难拿分；这是模型出现前的标定，前沿模型现在已远超 34%。

**数学的两种评法：** 只看最终答案（answer-only），或检查每一步推理（process）；后者对应训练里的 process reward model。

**聚合榜：** Open LLM Leaderboard 把多个 benchmark 合成一个排名，第二版换成了更难的 MMLU-Pro、GPQA 等，但 2025 年 3 月已停止维护，原因是这些 benchmark 已过时；HELM 一次测准确率、校准、鲁棒、公平、毒性、效率等多个维度，更严谨但更新慢。

**Staff 层：**
- Benchmark 有保质期：被引用得越多、泄漏和针对性优化越多，饱和得越快，连榜单本身也会退役。答题时讲「现在用什么、还剩多少区分度」比背旧名字有分量，并先查最新状态。
- 饱和后分数差距在噪声内：一个 4 选 1 的 90% 与 92% 之间，在 1 万多题上标准误约 0.3 个点，但标注错误和 prompt 格式带来的波动往往更大，不应读成能力差距。
- 报分必须带设置：few-shot 个数、是否 CoT、采样次数、答案提取方式。不同设置下的分数不能直接比。
