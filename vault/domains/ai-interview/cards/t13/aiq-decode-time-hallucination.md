---
id: aiq-decode-time-hallucination
node: t13.decoding-strategies-decode-time
type: qa
step: 4
tags: [面试题, aiei::13.21]
---
## Q
**Decode-time 去幻觉 · DoLa 与 contrastive decoding**｜面试题 · 加分

不改模型权重，能不能只在解码阶段减少幻觉？说说 DoLa 和 contrastive decoding 的原理，以及你会不会在生产里用。

## A
**一句话：** 两者都是「对比」：用一个更不可靠的分布去扣掉通用、空泛的部分，留下强模型独有的知识。DoLa 对比同一个模型的深层和浅层，contrastive decoding 对比大模型（expert）和小模型（amateur）。

```mermaid
flowchart TD
  A[同一前缀] --> B[深层 logits]
  A --> C[浅层 logits]
  B --> D[log p深 - log p浅]
  C --> D
  D --> E[限制在深层可信的候选内]
  E --> F[采样]
```

| | DoLa | Contrastive decoding |
|---|---|---|
| 对比对象 | 同一模型的成熟层和较早层 | expert 与 amateur 两个模型 |
| 直觉 | 事实知识在较深层才成形 | 两者共有的毛病是通用套话 |
| 额外成本 | 多算一次早期层的输出头，开销小 | 要同时跑一个小模型 |

得分形如 log p_expert(x) − log p_amateur(x)，并且只在 expert 概率不太低的候选里取（否则会选中两边都认为荒谬的 token）。

**Staff 层：**
- 这类方法在 TruthfulQA 一类基准上有提升，但对长文本事实性、领域知识的收益不稳定，改的是「选哪个 token」，模型不知道的事实它仍然不知道。
- 生产里去幻觉的主力是 RAG 加引用校验、拒答校准和事后核查；decode-time 对比属于锦上添花，而且多数服务框架没有现成支持，自己实现要改采样循环，还会拖慢 TPOT。
- 要采用就按幻觉率、延迟、拒答率三项一起评，不能只看事实性分数。
