---
id: aiq-ffn-role
node: t07.ffn-swiglu-feed-forward-network
type: qa
step: 1
tags: [面试题, aiei::7.9]
---
## Q
**FFN · 作用、为什么先升维、缩小会怎样**｜面试题 · 必会

FFN 在 transformer 里起什么作用？为什么中间层要比 d 大（通常 4 倍）？把它缩小会怎样？

## A
**一句话：** attention 只负责在 token 之间做加权混合，输出是 V 的线性组合；FFN 逐 token 加一层带非线性的大变换。非线性和大部分参数、「知识」的存储都在 FFN。

```mermaid
flowchart TD
  X[x 维度 d] --> U[W1 升到 4d]
  U --> S[非线性 GELU 等]
  S --> D[W2 降回 d]
```

```
FFN(x) = W2 · σ(W1·x + b1) + b2       W1: d -> 4d    W2: 4d -> d
```

同一套 W1、W2 对每个位置都用，所以它是 position-wise；token 之间不发生任何交互。

**为什么升维：** 非线性要在更宽的空间里才有足够多的「特征槽」。把 d 维压进一个更宽的隐层，再投影回来，能表达的特征组合比同宽度的变换多得多。倍数 4 是原论文的经验选择，没有理论最优。

**参数账：** 两个矩阵共 2·d·4d = 8d²；attention 的 Wq、Wk、Wv、Wo 共 4d²。FFN 占一层的 8/12 = 2/3。LLaMA-7B 一层 202M 个参数，其中 FFN 135M（约 67%）。

**缩小的后果：** 4d 缩到 2d，FFN 参数减半，显存和 decode 延迟都省（decode 每步要读完整个模型的权重，FFN 占了其中 2/3）。代价是模型存事实和模式的容量变小，质量下降，尤其是知识密集的任务。

**Staff 层：**
- 把 FFN 看成 key-value 存储：W1 的每一行是一个「模式探测器」，命中后激活，W2 对应的列写入相关内容。实验里能找到专管某些事实的神经元，这是模型知识大多存在 FFN 的证据之一。
- 保持总参数不变时，FFN 与 d 的比例在相当宽的范围内对 loss 影响很小，所以 4 倍是「不出错的默认」；真正需要权衡的是 FFN 和层数、宽度怎么分。
- 想要更大容量又不增加每 token 的计算，用 MoE：把一个 FFN 换成几十个小 FFN，每个叫 expert（专家），每个 token 只走其中的 top-k 个。attention 不做 MoE。

<details class="pt" markdown="1"><summary>追问</summary>

- **只有 attention、没有 FFN 的模型会怎样？** 纯 attention 层数堆再多，每个 token 的更新仍是对 V 的线性加权，缺少逐 token 的非线性变换，表达力和收敛都明显更差。

</details>
