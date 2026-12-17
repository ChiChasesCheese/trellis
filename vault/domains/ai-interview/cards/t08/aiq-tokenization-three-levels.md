---
id: aiq-tokenization-three-levels
node: t08.tokenization-tokenization-levels
type: qa
step: 2
tags: [面试题, aiei::8.16]
---
## Q
**Word、character、subword · 三种粒度的取舍**｜面试题 · 必会

tokenization 的三种粒度（word、character、subword）各有什么取舍？为什么现代 LLM 几乎都用 subword？

## A
**一句话：** word 词表太大且遇到没见过的词就无解；character 永远能切但序列太长；subword 让常见词保持整体、生僻词拆成熟悉的片段，在词表大小和序列长度之间取平衡。

| | Word | Character | Subword |
|---|---|---|---|
| 词表 | 几十万 | 几百到几万 | 3 万到 20 万 |
| 未见过的词 | 只能变 UNK | 没有 | 拆成已知片段 |
| 序列长度 | 最短 | 最长 | 中等 |
| 语义单元 | 完整 | 单个字母无意义 | 多数是词或词根 |

Word-level 的真实例子：Transformer-XL 在 WikiText-103 上的词表约 267K，词表大到 softmax 只能用 adaptive 近似。「book」和「books」是两行互不相关的 embedding，形态相近的词不共享参数。

**序列长度的算术（假设：英文平均约 5.7 字符含空格，subword 约 1.3 token 每词）：**

| 量 | 数值 |
|---|---|
| character | 5.7 token 每词 |
| subword | 1.3 token 每词 |
| 长度比 | 5.7 / 1.3 ≈ 4.4 倍 |
| attention 按 n² | 约 19 倍 |

**Staff 层：**
- 字符级的代价有两层：同样的窗口装下的文本少 4 倍多；模型还要在前几层先学会「把字母拼成词」，占用本该用于语义的容量。
- 现代方案常取「更细的下限」：byte-level 把 256 个字节当基础字符，再在上面合并，兼得字符级的「永不 UNK」和 subword 的压缩。
- 大词表在 word 级的失败也解释了 subword 的起源：词表能做到合理大小，同时词形变化（run、running、runner）能共享片段。

<details class="pt" markdown="1"><summary>追问</summary>

- **有没有不用 tokenizer 的模型？** 有，直接在字节上跑（如 ByT5、MegaByte 一类），代价是序列长 4 倍以上，需要局部到全局的分层结构来补偿；主流 LLM 没采用。

</details>
