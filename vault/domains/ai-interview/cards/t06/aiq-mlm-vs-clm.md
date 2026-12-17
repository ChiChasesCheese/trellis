---
id: aiq-mlm-vs-clm
node: t06.clm-mlm
type: qa
step: 2
tags: [面试题, aiei::6.7, aiei::2.2]
---
## Q
**MLM vs CLM · 预训练目标的取舍**｜面试题 · 必会

主要的预训练目标有哪几种，区别是什么？Masked language modeling 什么时候用，为什么生成模型基本都用 CLM？

## A
**一句话：** CLM 只看左边、预测下一个 token，天然能生成；MLM 遮掉一部分 token、看两边来填，得到双向表示，适合理解类任务，但不能自回归生成；prefix LM 是折中：前缀双向、后半段因果。

| 目标 | 可见上下文 | 代表 | 擅长 |
|---|---|---|---|
| CLM | 只有左边 | GPT、Llama | 生成、通用 |
| MLM | 左右两边 | BERT | 分类、embedding |
| Prefix LM | 前缀双向，其余因果 | T5、UL2 的变体 | 翻译等 seq2seq |

**MLM 的做法：** 随机选约 15% 的 token，只在这些位置算 loss。BERT 里被选中的 token 其中 80% 换成 [MASK]，10% 换成随机 token，10% 保持不变，让模型不会只在看到 [MASK] 时才干活。例子：“我 爱 [MASK] 苹果” 预测 `吃`，可以同时用到右边的 `苹果`。

**为什么生成模型都选 CLM：**
- 目标和用途一致：生成就是一个 token 一个 token 往右写。
- 信号更密：CLM 每个位置都有 loss，MLM 只有约 15%，同样的 token 数 MLM 的训练信号少很多。
- 通用性：解码器靠 prompt 就能做分类、抽取，编码器很难转成生成。

**Staff 层：**
- 编码器没有过时：embedding、reranker、分类这类不需要生成的任务，双向编码器同等参数下通常更便宜、更准，近年仍有新的编码器模型出现。
- 推理成本差别：编码器一次 forward 就得全部输出，解码器生成要逐 token 跑，还要管 KV cache。
- 选型判断：只要输出是标签或向量，先考虑编码器；输出是文本，用解码器。
