---
id: aiq-transformer-block
node: t07.transformer-block
type: qa
step: 1
tags: [面试题, aiei::7.8]
---
## Q
**Transformer block · 由哪些部分组成**｜面试题 · 必会

一个 transformer block（layer）里有哪些组件？它们各自负责什么？整个模型怎么由 block 搭起来？

## A
**一句话：** 一个 block 有两个子层：**attention**（token 之间交换信息）和 **FFN**（每个 token 单独加工），每个子层前面一个 norm、外面一道残差。整个模型就是把同样结构的 block 堆 L 层。

```mermaid
flowchart TD
  X[输入 x] --> N1[Norm]
  N1 --> A[Attention]
  A --> R1[加回 x]
  X -. 残差 .-> R1
  R1 --> N2[Norm]
  N2 --> F[FFN]
  F --> R2[加回 h]
  R1 -. 残差 .-> R2
```

```
h = x + Attention(Norm(x))     # 子层 1：混合不同 token
y = h + FFN(Norm(h))           # 子层 2：逐 token 加工
```

| 组件 | 作用 |
|---|---|
| Attention | 按相关度从别的 token 取信息（decoder 里带 causal mask） |
| FFN | 逐 token 的两层 MLP，提供非线性和大部分参数 |
| 残差 | 子层只学「增量」，梯度可以直通 |
| Norm | 控制每层输入的尺度，训练才稳定 |

**整个模型的路径：** token id → embedding（一张 V×d 的表）→ L 个 block → 最后再 Norm 一次 → LM head（d×V 的矩阵）→ 每个词表项一个 logit → softmax 得到下一个 token 的概率。LLaMA-7B 堆 32 层，70B 堆 80 层。

**Staff 层：**
- 参数分布：标准 MHA + 4d 的 FFN，每层 attention 约 4d²，FFN 约 8d²，三分之二在 FFN。GQA 会把 attention 那部分再缩小一些。
- 一种好用的看法：**残差流**（residual stream）。所有 block 共读共写同一条 d 维的流，attention 和 FFN 各往里加一点东西，最后 LM head 从这条流里读答案。
- 层数决定 decode 延迟：每生成一个 token 都要顺序过完 L 层，层数线性增加每 token 的时间；宽度则可以靠多卡切分摊薄。
- PaLM 把 attention 和 FFN 改成并行相加（y = x + Attn(Norm(x)) + FFN(Norm(x))），大规模训练快约 15%（两个子层的矩阵乘可以合并）；质量在 62B 规模上没有下降，在 8B 规模上有小幅下降；此后只有少数模型沿用。
