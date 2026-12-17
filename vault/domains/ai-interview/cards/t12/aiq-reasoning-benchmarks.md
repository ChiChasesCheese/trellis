---
id: aiq-reasoning-benchmarks
node: t12.reasoning-benchmarks
type: qa
step: 1
tags: [面试题, aiei::12.19]
---
## Q
**推理 benchmark · 哪些已饱和**｜面试题 · 必会

评测 reasoning model 常用哪些 benchmark？哪些已经饱和，现在靠什么区分前沿模型？评测方法本身要注意什么？

## A
**一句话：** 数学类的 GSM8K、MATH 已饱和，竞赛题 AIME 也快顶到头；代码里 HumanEval 饱和，GPQA Diamond 和 SWE-bench Verified 在前沿也已接近饱和。2026 年还有区分度的是更难、更新或更长任务的一批：Humanity's Last Exam（HLE）、FrontierMath、ARC-AGI-2、LiveCodeBench，以及更难的 agentic 软件工程榜；这个名单每半年就会变，引用前要查榜单当前状态。

| Benchmark | 测什么 | 状态 |
|---|---|---|
| GSM8K | 小学应用题 | 饱和 |
| MATH | 竞赛数学 | 饱和 |
| AIME | 竞赛数学，整数答案 | 推理模型已报告 90% 上下 |
| GPQA | 研究生科学 | 接近饱和 |
| LiveCodeBench | 持续更新的竞赛编程 | 抗污染，仍常用 |
| HLE | 专家出的封闭式难题 | 有区分度 |
| FrontierMath | 研究级数学 | 有区分度 |
| ARC-AGI | 从少量例子归纳规则 | v1 已被攻克，v2 更难 |

AIME 的实例：o3 发布时报告 AIME 2024 约 91.6%（不带工具），已经没有多少上升空间；AIME 每年只有 30 题，分数的噪声也大，一题就是 3.3 个点。

**评测方法：**
- **pass@1：** 一次采样是否正确，最接近真实使用。
- **majority@N：** N 条投票，通常高于 pass@1；同一个模型在 pass@1 和 majority@32 下分数差很大。
- **best-of-N 加 verifier：** 取决于 verifier 质量。

**Staff 层：**
- AIME 只有 30 题，pass@1 要多次采样取平均才稳；报单次运行的分数，波动本身就能盖过模型间差距。
- 污染：公开题会进训练数据。LiveCodeBench 这类持续更新、按发布日期切分的榜单才能分辨「会做」和「见过」。
- 要报告 thinking budget、采样次数、是否带工具：同一模型在不同设置下分数能差很多，比较时必须同设置。
- 自己的业务任务上建小评测集，比追公开榜单可靠。
