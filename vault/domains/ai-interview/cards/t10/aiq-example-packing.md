---
id: aiq-example-packing
node: t10.chat-template-example-packing
type: qa
step: 2
tags: [面试题, aiei::10.23]
---
## Q
**Example packing · 什么时候会伤害质量**｜面试题 · 必会

什么是 example packing？它为什么能加速训练，又在哪些情况下会损害 SFT 质量？

## A
**一句话：** Packing 把多条短样本拼进一条定长序列里，省掉 padding（补齐用的无效 token），提高 GPU 利用率。代价是样本边界处理不对时，模型会看见别的样本、学到跨样本的虚假关联。

```mermaid
flowchart TD
  A[短样本 若干条] --> B[加分隔符拼接]
  B --> C[切成定长序列]
  C --> D{attention 能否跨样本}
  D -->|能| E[边界泄漏]
  D -->|不能| F[每条样本独立]
```

**为什么省：** 样本长度差别大时，按最长对齐的 batch 里大半是 padding。算一个例子：每条平均 300 token，最长 2,048，不 packing 时每条补到 2,048，有效比例 300 ÷ 2,048 ≈ 15%；packing 到 2,048 的序列，有效比例接近 100%，同样硬件上每步处理的有效 token 多约 6 倍。（只算有效 token 占比，真实加速还受 attention 开销等影响。）

**什么时候出问题：**
- 朴素 packing 里后面的样本能 attend 到前面的样本。分隔符弱、模板不统一时，模型把前一条的内容混进当前回答。
- 严格输出格式（JSON、固定 schema）：跨样本上下文增加格式错误，要看格式违规率。
- loss mask 做错：让模型去预测下一条样本的开头。
- 样本很长时，一条序列放不下几个，收益本来就小。

**修法：**
- 用带样本边界的 attention mask（每条样本只看自己，位置编码也从 0 重新开始），许多训练框架的 padding-free 或 varlen（变长）注意力 kernel 支持，这样 packing 在数学上等价于不 packing。
- 没有这个支持时，用清晰分隔符加正确的 per-example mask，并监控目标指标。

**Staff 层：**
- Packing 改变每个 batch 里的样本数：同样的序列数里样本变多，等价的 batch 大小和学习率可能要跟着调；按有效 token 数归一化 loss，避免长短样本权重变化。
- 开 packing 前后各训一次，对比格式合规率，而不只看 loss；脆弱的结构化任务不行就关掉。
