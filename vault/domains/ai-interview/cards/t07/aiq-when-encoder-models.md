---
id: aiq-when-encoder-models
node: t07.decoder-only-architecture-types
type: qa
step: 3
tags: [面试题, aiei::7.18]
---
## Q
**Encoder 模型 · 什么时候仍然选它**｜面试题 · 追问

decoder-only 这么强，什么情况下你仍然会选 encoder-only 或 encoder-decoder？

## A
**一句话：** 任务本身**不需要生成**（分类、抽取、检索、排序），或者**输入和输出结构不同**（翻译、转写），而且延迟、成本、吞吐是硬约束时。

| 场景 | 选择 | 原因 |
|---|---|---|
| 文本分类、NER、情感 | encoder-only | 输出是标签；双向看整句 |
| 句向量、语义搜索 | encoder-only | 一次前向出一个向量 |
| 交叉重排序（cross-encoder rerank） | encoder-only | 把 query 和文档拼一起判相关 |
| 翻译、语音转写（Whisper） | encoder-decoder | 输入整体编码，输出逐步生成 |
| 输入很长、输出很短（固定文档摘要） | encoder-decoder | 编码只做一次 |

**成本账：** 一次前向约 2N·token 数的 FLOPs。BERT-base 约 1.1 亿参数，7B 的 decoder-only 约是它的 64 倍：对每天上百万条文本做分类，encoder 能便宜将近两个数量级的算力，延迟也是毫秒级，GPU 甚至 CPU 都可以。

**Staff 层：**
- 是否要换，用**评测**回答：在你的数据上比较微调后的小 encoder 和 prompt 好的 decoder-only，看准确率、p99 延迟、每千次调用成本。标注数据足够时，小模型常常追平甚至更好，而且输出是固定的标签，不会格式出错。
- encoder 路线并没停：2024 年发布的 ModernBERT 把 RoPE、门控 FFN 等现代部件带回 encoder，上下文做到 8K，并交替使用局部和全局 attention 层，用在检索和分类上。
- 生成式模型也在吃掉 embedding 任务：用 decoder-only 微调出来的向量模型在检索榜上很强，但推理成本高很多，所以线上通常还是小 encoder 做召回，大模型只做重排或生成。
- 一个检查：如果你的需求最终要把输出交给用户读（解释、改写、总结），就别用 encoder；如果是给下游程序用的标签或向量，先考虑 encoder。
