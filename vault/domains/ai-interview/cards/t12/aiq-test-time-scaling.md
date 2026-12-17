---
id: aiq-test-time-scaling
node: t12.inference-time-compute-scaling
type: qa
step: 1
tags: [面试题, aiei::12.11]
---
## Q
**Inference-time compute scaling · 是什么**｜面试题 · 必会

什么是 inference-time（test-time）compute scaling？为什么重要？有哪些做法？

## A
**一句话：** 除了加大模型和训练算力，还可以在推理时花更多算力换准确率：让模型想得更久或多试几次。重要的原因是它是第三条 scaling 轴，而且可以按题目难度和延迟预算逐请求调节，不用换模型。

把推理看成搜索：部分推理链是状态，写下一步是动作，LLM 是策略，PRM 或 verifier 给路径打分。做法按算力花在哪分两类。

| 类型 | 做法 | 要不要打分器 |
|---|---|---|
| 并行 | best-of-N：独立生成 N 条，verifier 选最高分 | 要 |
| 并行 | majority voting（self-consistency）：取最常见答案 | 不要 |
| 串行 | 逐步 beam search：每步留 top-B，PRM 打分剪枝 | 要 |
| 串行 | sequential revision：写、批评、改，多轮 | 最好有外部反馈 |

串行里最有效的反馈是外部的：代码执行的报错、calculator 或 solver 的结果。reasoning model 把「revision」直接写进了一条长 thinking 里（"Wait, ..."）。

**Staff 层：**
- **证据：** Snell 等人（2024）发现，在小模型本来就有一定成功率的题上，按难度分配测试期算力，可以让小模型在算力相当时胜过大约 14 倍参数的模型；同样的准确率下，所需算力比 best-of-N 基线少约 4 倍。对特别难的题，换大模型比加测试期算力更划算。（14 倍是 FLOPs 匹配的对比，4 倍是和 best-of-N 的对比，两个数字不是同一件事。）
- **和成本的换算：** best-of-N 的成本是 N 倍输出 token（N=16、每条 2,000 tokens，就是 32,000 tokens）；一条 32,000 tokens 的长思考成本相同，但前者可以并行（延迟低），后者只能串行（延迟高）。
- **上限：** o1 发布时给出的曲线显示准确率随测试期算力大致呈对数增长，意味着每多一倍算力收益在变小。没有 verifier 或者 verifier 会被钻空子时，N 越大越容易选中「会骗 verifier 的坏答案」。
