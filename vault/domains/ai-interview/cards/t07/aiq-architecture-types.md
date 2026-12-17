---
id: aiq-architecture-types
node: t07.decoder-only-architecture-types
type: qa
step: 1
tags: [面试题, aiei::1.7, aiei::2.3]
---
## Q
**架构 · encoder-only、decoder-only、encoder-decoder**｜面试题 · 必会

transformer 的主要架构分哪几类？它们的区别是什么？什么情况下选哪一类？

## A
**一句话：** 三类用的是同一种 block，区别是 **attention 的 mask 和预训练目标**：encoder-only 双向看整句，擅长「理解」；decoder-only 只看过去，擅长「续写」；encoder-decoder 先整体编码输入，再生成输出。

| 类型 | attention | 预训练目标 | 代表 |
|---|---|---|---|
| Encoder-only | 双向 | 遮住 15% 的 token 再猜（MLM） | BERT |
| Decoder-only | causal | 预测下一个 token | GPT、LLaMA |
| Enc-Dec | 编码器双向，解码器 causal + cross | 把被抹掉的片段还原 | T5、BART |

```mermaid
flowchart TD
  A[要生成文本吗] -->|不需要| B[encoder-only]
  A -->|需要| C[输入输出结构差很多吗]
  C -->|是 先整体编码| D[encoder-decoder]
  C -->|否 或要通用能力| E[decoder-only]
```

**怎么选：**
- **分类、实体识别、句向量、检索排序：** encoder-only，看整句，小、快、便宜。
- **翻译、语音转写（Whisper）、固定文档的摘要：** encoder-decoder，输入整体编码一次，输出逐个生成。
- **聊天、写代码、推理、工具调用，以及不想为每个任务换架构时：** decoder-only。

**Staff 层：**
- 三者只是 mask 不同：一个 mask 设计（prefix-LM：前缀双向、后面 causal）就能在同一套权重里同时做 encoder 和 decoder 的事，所以架构之争本质上是 mask 与目标函数之争。
- decoder-only 读 prompt 时前面的 token 看不到后面的，对「理解整句」这类任务有天然的劣势，常见补法是把问题放到 prompt 末尾，或把最后一个 token 的隐状态当作句向量（需要额外训练）。
- 成本上，encoder-decoder 的编码器只对输入跑一次，每步只有小的解码器和 cross-attention；输入长、输出短的任务它很划算。decoder-only 则把输入和输出放在一个序列里，靠 KV cache 复用。
