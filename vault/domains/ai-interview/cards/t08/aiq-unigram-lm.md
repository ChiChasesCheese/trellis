---
id: aiq-unigram-lm
node: t08.wordpiece-unigram
type: qa
step: 2
tags: [面试题, aiei::8.19]
---
## Q
**Unigram LM · 自顶向下的 tokenizer**｜面试题 · 必会

Unigram Language Model tokenizer 的训练和编码是怎么做的？它和 BPE 的思路有什么根本不同？

## A
**一句话：** BPE 从小词表往上合并；Unigram 从一个很大的候选词表出发，每个 token 有一个概率，反复删掉「删了损失最小」的 token，直到剩下目标大小。一个词有多种切法时，选概率乘积最大的那种。

```mermaid
flowchart TD
  A[大候选词表] --> B[EM 估计 token 概率]
  B --> C[算每个 token 的删除代价]
  C --> D[删掉代价最小的一批]
  D --> E{达到目标大小}
  E -->|否| B
  E -->|是| F[最终词表加概率]
```

**一个词的多种切法（假设概率 p(hug)=0.15、p(h)=0.1、p(u)=0.3、p(g)=0.1、p(ug)=0.2）：**

| 切法 | 概率 | 计算 |
|---|---|---|
| hug | 0.15 | 0.15 |
| h + ug | 0.02 | 0.1 × 0.2 |
| h + u + g | 0.003 | 0.1 × 0.3 × 0.1 |

编码取最大者 hug；用 Viterbi 动态规划在所有切分里找，不用枚举。

**训练细节：**
- 初始词表约上百万个高频子串（SentencePiece 默认约一百万），所有单字符一定保留，保证任何文本可切。
- 每轮 EM 重估概率，算出「删掉某 token 后语料总对数似然下降多少」，每轮只保留代价最大的约 75%（SentencePiece 的 shrinking factor 默认 0.75），其余删掉，重复。

**Staff 层：**
- 它同时给出每个词的多种切分和概率，所以能做 subword regularization：训练时按概率随机采样不同切法（SentencePiece 的 sampling 模式），让模型对切分噪声更鲁棒，对翻译等任务有帮助。LLM 预训练基本不用，因为预训练要的是确定的、可复现的 token 序列。
- 代价：训练更慢（要 EM 加 Viterbi），词表是概率模型而不是一张有序规则表，复现要同一份模型文件。
- 用到的模型：T5、ALBERT、XLNet 经 SentencePiece 使用 Unigram。
