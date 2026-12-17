---
id: aiq-train-tokenizer
node: t08.vocabulary-size-tokenizer
type: qa
step: 2
tags: [面试题, aiei::8.23]
---
## Q
**训练 tokenizer · 从语料到可用的词表**｜面试题 · 必会

如果要从头训练一个 tokenizer，你会怎么做？每一步有什么要注意的？

## A
**一句话：** 取一份有代表性的语料样本，选算法和词表大小，训练，加上 special token，再用一组固定指标验证。tokenizer 训练一次，之后冻结，因为模型的 embedding 行是和 ID 绑定的。

```mermaid
flowchart TD
  A[抽样代表性语料] --> B[定算法和词表大小]
  B --> C[归一化和切块规则]
  C --> D[训练 BPE 或 Unigram]
  D --> E[加 special token]
  E --> F[验证压缩率和往返]
  F --> G[冻结并随模型保存]
```

**每步要点：**

| 步骤 | 要点 |
|---|---|
| 抽样 | 按目标配比抽样；语言和领域都要覆盖，不是简单按原始比例 |
| 算法 | 通用选 byte-level BPE；无空格语言选 SentencePiece |
| 规则 | 归一化、数字怎么切、空白怎么处理，在训练前定好 |
| special token | 提前预留 ID，包括聊天模板和工具调用用到的 |
| 验证 | 按语言量 tokens per word，抽样检查常见词是单 token |

**往返检查：** 对大批文本做 `decode(encode(x)) == x`，不一致的样本要查（归一化不可逆、非法字节）。

**Staff 层：**
- 语料配比决定词表分配：想让某语言压缩得好，就要在 tokenizer 训练语料里提高它的占比，哪怕模型训练语料里它占比不高；LLaMA 3 在一个 100K 词表基础上额外加了 28K 非英语 token，正是为了这个。
- 样本要和模型最终训练的语料同分布：用过滤前的网页训练 tokenizer，会学出站点导航、重复串这类 token，成为幽灵 token，要用清洗后的数据。
- 加新语言或领域：不重训，而是扩词表加新行，并继续训练；重训会让所有旧 ID 失效。
- 代码模型要特别检查缩进、连续空格和换行是否有专用 token，这对代码的压缩率影响很大。
- 数字、URL、emoji 这类高频但结构化的内容，在验证集里单独看压缩率，别被英文散文的均值掩盖。
