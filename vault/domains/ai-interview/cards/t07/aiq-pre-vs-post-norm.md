---
id: aiq-pre-vs-post-norm
node: t07.residual-connection-pre-norm
type: qa
step: 2
tags: [面试题, aiei::7.11]
---
## Q
**Pre-norm vs post-norm**｜面试题 · 必会

pre-norm 和 post-norm 的区别是什么？（Norm 指把一个向量的数值尺度调回稳定范围的层。）为什么现代 LLM 几乎都用 pre-norm？

## A
**一句话：** 区别只是 Norm 放在哪：post-norm 在残差相加**之后**归一化，pre-norm 在子层**之前**归一化。pre-norm 让残差支路上没有任何 Norm，梯度可以原样回传，深层更稳，不再强依赖 warmup。

```
post-norm:  y = Norm( x + F(x) )        # 残差支路也过 Norm
pre-norm:   y = x + F( Norm(x) )        # 残差支路是干净的恒等通路
```

```mermaid
flowchart TD
  A[x] --> B[子层 F]
  B --> C[相加]
  A -. 残差 .-> C
  C --> D[Norm]
  D --> E[y]
```

上图是 post-norm：每一层的输出都要穿过一次 Norm，梯度每过一层就被改一次尺度；pre-norm 里 Norm 只在子层那一支。

| | post-norm | pre-norm |
|---|---|---|
| 初始梯度 | 靠近输出的层梯度偏大 | 各层较均匀 |
| warmup | 必须，学习率还要小 | 要求宽松 |
| 深层稳定性 | 差，几十层就难训 | 好 |
| 最终质量 | 常见说法是略好 | 常见说法是略低 |

**Staff 层：**
- 原始 Transformer、BERT 用 post-norm（6 到 24 层）；GPT-2 起改成 pre-norm，并在最后一层之后多加一个 final norm；LLaMA、Mistral 等沿用。
- pre-norm 的代价：残差流的范数逐层增长，深层的每一层增量相对越来越小，对最终输出贡献偏低；最后的 final norm 是必需的。
- 折中方案：**sandwich norm**，子层前后各放一个 norm（Gemma 2 的做法）；DeepNorm 缩放残差再配合特殊初始化，让 post-norm 的深度做到上千层。「post-norm 质量略好」是常见说法，不同设置下结论不完全一致。
- 判断是否要换：训练出现 loss 突刺或梯度范数不稳，先查 norm 位置、学习率 warmup 和 QK 缩放，再动别的。
