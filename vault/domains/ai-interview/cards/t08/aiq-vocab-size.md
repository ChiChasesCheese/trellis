---
id: aiq-vocab-size
node: t08.vocabulary-size-tokenizer
type: qa
step: 1
tags: [面试题, aiei::8.22]
---
## Q
**Vocabulary size · 怎么选多大**｜面试题 · 必会

tokenizer 的词表应该多大？说清楚太小、太大各自的代价，以及现代模型的取值。

## A
**一句话：** 词表大，每个 token 装的文本多，序列短；词表小，序列长。但词表每多一行，embedding 和输出层都多一行参数，输出层每步还多一份计算，稀有 token 也更难训练。

| 模型 | 词表 |
|---|---|
| GPT-2 | 50,257 |
| LLaMA 1/2 | 32,000 |
| GPT-4（cl100k） | 约 100K |
| LLaMA 3 | 128,256 |

**算术（LLaMA 3 8B 形状：d = 4096，V = 128,256，输入输出 embedding 不共享）：**

| 量 | 算式 | 结果 |
|---|---|---|
| embedding | 128,256 × 4,096 | 约 525M 参数 |
| 输出层 | 同上 | 约 525M，两张表共 1.05B，占 8B 的 13% |
| 输出层 FLOPs | 2 × d × V | 约 1.05 GFLOP 每 token，占前向约 7% |
| LLaMA 2 对照 | 32,000 × 4,096 | 约 131M |

7% 不含 attention 随上下文增长的部分。

**收益侧：** LLaMA 3 的新 tokenizer 把一段英文样本的压缩率从 3.17 提高到 3.94 字符每 token，同样的文本少约 20% 的 token。序列短 20%：KV cache 和 API 计费同比少 20%，attention 的平方项少得更多。

**Staff 层：**
- 词表小的模型更吃亏：embedding 占参数比例大，且输出层的 softmax 在每个解码步都要算。若 1B 模型的 d = 2048：128,256 × 2,048 ≈ 263M，一张表占两成多，不共享的两张表约占一半。所以小模型常取较小的词表，或共享输入输出 embedding。
- 稀有 token 问题：词表越大，尾部的 token 在训练里出现得越少，其 embedding 训练不足。若 tokenizer 的训练语料和模型训练语料不一致，会出现几乎没见过的「幽灵 token」，被输入时输出不可预测（glitch tokens）。上线前要扫描低频 token。
- 词表扩张对大模型有利：有研究（Scaling Laws with Vocabulary）发现最优词表随计算量增长，常见模型的词表偏小。这是一个仍在更新的结论，别把 128K 当成定论。
- 多语言场景下，加词表比加数据更直接地降低非英语的序列长度。

<details class="pt" markdown="1"><summary>追问</summary>

- **共享输入输出 embedding（weight tying）什么时候用？** 小模型里省下一整张表；大模型占比小，通常不共享，让输入输出各自学习。

</details>
