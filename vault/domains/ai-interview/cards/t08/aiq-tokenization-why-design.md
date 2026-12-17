---
id: aiq-tokenization-why-design
node: t08.tokenization-tokenization-levels
type: qa
step: 1
tags: [面试题, aiei::2.18]
---
## Q
**Tokenization · 它是什么，为什么是设计决策**｜面试题 · 必会

什么是 tokenization？为什么说 tokenizer 的选择是模型的关键设计决策，而不是预处理细节？

## A
**一句话：** tokenizer 把文本切成词表里的片段（token），再映射成整数 ID；模型只看得到 ID。词表和切分方式一旦定下，embedding 矩阵、输出层、序列长度、成本都跟着定下，训练开始后无法更改。

```mermaid
flowchart TD
  A[原始文本] --> B[切成 token]
  B --> C[查词表得 ID]
  C --> D[embedding 向量]
  D --> E[transformer]
  E --> F[输出层 logits]
  F --> G[选出下一个 ID]
  G --> H[ID 还原成文本]
```

**为什么是设计决策，四条链路：**

| 影响 | 机制 |
|---|---|
| 参数量 | embedding 和输出层都是 V × d，V 是词表大小 |
| 序列长度 | 平均每个词切成几个 token，决定同样文本占多少 context |
| 成本 | API 按 token 计费，attention 随长度平方增长 |
| 行为 | 模型只看得到片段，看不到片段内部的字母或数字 |

**Staff 层：**
- 词表大小直接改模型形状：V = 128,256、d = 4096 时，embedding 约 525M 参数；输出层不共享权重的话再来一份。词表是架构的一部分，不能事后换。
- tokenizer 和训练数据的关系：词表里的合并规则来自 tokenizer 训练语料。如果这份语料与模型训练语料分布不同，会出现训练中几乎没见过的 token，它们的 embedding 基本没被训练。
- 能用「同一段文本不同模型的 token 数」做的比较：只能跨 tokenizer 比 bits per byte 一类按字节归一的指标，不能直接比 per-token 的 perplexity。

<details class="pt" markdown="1"><summary>追问</summary>

- **能给训练好的模型换 tokenizer 吗？** 不能直接换：embedding 和输出层的每一行都对应旧 ID。只能新增 token 并继续训练新行，或做 embedding 迁移加再训练。

</details>
