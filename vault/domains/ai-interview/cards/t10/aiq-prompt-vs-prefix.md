---
id: aiq-prompt-vs-prefix
node: t10.prompt-tuning-prefix-tuning
type: qa
step: 2
tags: [面试题, aiei::10.7]
---
## Q
**Prompt tuning vs prefix tuning · 区别**｜面试题 · 必会

prompt tuning 和 prefix tuning 都是加"虚拟 token"。区别在哪？

## A
**一句话：** Prompt tuning 只在**输入 embedding 层**加可学习向量，后面各层的表示由模型自己算出；prefix tuning 在**每一层 attention** 里都加一组可学习的 key 和 value 向量，每层都被直接引导，表达力更强，参数也更多。

```mermaid
flowchart TD
  A[Prompt tuning] --> B[输入层加 k 个向量]
  B --> C[后续层自己算]
  D[Prefix tuning] --> E[每层 K V 前加向量]
  E --> F[每层都被引导]
```

**参数量对比（先说假设）：** 前缀长度 k = 20，hidden = 4096，32 层：
- Prompt tuning：20 × 4096 = 81,920。
- Prefix tuning：20 × 2（K 和 V）× 32 层 × 4096 = 5,242,880，是前者的 64 倍（2 × 32）。

**机制上：** attention 在每层里让真实 token 的 query 同时去看这 k 个额外位置的 K 和 V，就像序列前面多了 k 个"不存在的 token"，但这些位置的 K、V 是直接训练出来的，而不是由前一层的输出算出来的。

**训练细节：** 直接优化每层的 K、V 不稳定，原论文先用一个小 MLP 从较小的向量重参数化出前缀，训练完只保留算好的前缀，丢掉 MLP。

**Staff 层：**
- 推理侧的代价：prefix 要作为 KV 的一部分放在每层的 cache 里，和输入 token 一样占显存，序列越长相对占比越小，但每个请求都有。
- 容量仍受限于前缀长度，且前缀占用了上下文窗口和 attention 计算，因此在 LLM 时代更多被 LoRA 取代。
- 与手写的 system prompt 比，prefix 的特点是不占用词表，但不可解释、不可由人修改。
