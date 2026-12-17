---
id: aiq-bpe-wordpiece-unigram-sp
node: t08.wordpiece-unigram
type: qa
step: 3
tags: [面试题, aiei::2.20]
---
## Q
**四个名字 · BPE、WordPiece、Unigram、SentencePiece**｜面试题 · 必会

WordPiece、Unigram、SentencePiece 和 BPE 有什么区别？面试官让你在新项目里选一个，你怎么选？

## A
**一句话：** BPE、WordPiece、Unigram 是三种学词表的算法；SentencePiece 不是算法，是一个直接吃原始文本、内部可以跑 BPE 或 Unigram 的工具。

| | 方向 | 选 token 的依据 | 代表模型 |
|---|---|---|---|
| BPE | 自底向上合并 | 相邻对的频次 | GPT 系列、LLaMA |
| WordPiece | 自底向上合并 | 合并后的似然增益 | BERT |
| Unigram | 自顶向下剪枝 | 删除后的似然损失 | T5、ALBERT |
| SentencePiece | 框架 | 内部选 BPE 或 Unigram | LLaMA 1/2、T5 |

**怎么选：**
- 通用 decoder-only 大模型：byte-level BPE（可靠、快、无 UNK，生态最成熟）。
- 无空格语言占主要比例：SentencePiece（BPE 或 Unigram 均可），不依赖空格切词。
- 需要切分采样做正则化：Unigram。
- 微调 BERT 系：沿用它自己的 WordPiece 词表，不要换。

**Staff 层：**
- 三种算法在同样词表大小下的压缩率差距通常很小；真正影响结果的是：训练语料的语言配比、词表大小、pre-tokenization 规则、数字怎么切。比起争算法，这四项更值得花时间。
- 评估新 tokenizer 的方法：在留出文本上量 bytes per token 或 tokens per word，按语言分别量；再做小模型消融（同数据同算力，只换 tokenizer），比较按字节归一的 loss。
- 工程上的坑：同一模型的 HF 版和 tiktoken 版需要同一套 pre-tokenization 规则；只比对词表条数不够，要抽样比对切分结果。

<details class="pt" markdown="1"><summary>追问</summary>

- **SentencePiece 的 BPE 和 HF 的 byte-level BPE 一样吗？** 不一样：SentencePiece 把空格换成 ▁ 并直接在字符流上合并，没有预切分；字节只作为 byte fallback 兜底。

</details>
