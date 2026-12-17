---
id: aiq-speculative-variants
node: t13.speculative-decoding
type: qa
step: 3
tags: [面试题, aiei::13.24]
---
## Q
**不用独立 draft 模型的加速方法**｜面试题 · 加分

除了「小模型起草」，还有哪些让 decode 一步多出几个 token 的办法？各自的 draft 从哪来，适合什么任务？

## A
**一句话：** 它们都是「便宜地提出候选，再用 target 并行验证」，区别只在候选从哪来。多数保持无损（输出分布不变）。

```mermaid
flowchart TD
  A[候选 token 从哪来] --> B[提示词里已有的文本]
  A --> C[target 自己加几个预测头]
  A --> D[target 的浅层]
  A --> E[并行迭代猜未来]
  B --> F[Prompt lookup]
  C --> G[Medusa EAGLE]
  D --> H[Early exit]
  E --> I[Lookahead]
```

| 方法 | 候选来源 | 适合 |
|---|---|---|
| Prompt lookup | 在 prompt 里找和当前后缀匹配的 n-gram，取它后面的文本 | 摘要、抽取、代码改写，输出大量照抄输入 |
| Medusa | 在 target 的最后隐状态上加几个轻量预测头，一次预测多个后续位置，组成候选树 | 愿意微调这些头 |
| EAGLE / EAGLE-2 | 在特征层面自回归预测下一个特征，动态调整候选树 | 通用，接受率高；论文报告约 3–4 倍 |
| Lookahead | 用 Jacobi 迭代并行猜未来 n-gram，稳定后接受 | 不想改模型、不要额外权重 |
| Early exit / self-speculative | 用自己的前几层当 draft，后面的层验证 | 只想存一份模型和 KV |

**怎么选：** 输出会抄输入就先试 prompt lookup（零成本）；通用对话要高加速选 EAGLE 类；不想多存模型选 Medusa 或 self-speculative；独立 draft 模型最灵活但占两份显存。

**Staff 层：**
- 候选树把多个分支一起验证，一步验证的 token 数比 γ 大得多，所以更吃算力：同样在小 batch 才划算，大 batch 一样倒挂。
- 论文数字是单请求（batch = 1）、特定模型和基准上量出来的：EAGLE-2 报告 3.05–4.26 倍，更新的 EAGLE-3 最高 6.5 倍。线上混合负载、大 batch 下收益要小得多，上线前必须在自己的流量上重测。
- 这些方法需要框架实现 tree attention 和验证 kernel，不是改个参数；评估时要把「框架是否支持」算进成本。
