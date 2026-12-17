---
id: aiq-linearized-attention
node: t14.linearized-low-rank-attention
type: qa
step: 1
tags: [面试题, aiei::14.14]
---
## Q
**Linearized attention · 为什么是线性的**｜面试题 · 必会

什么是 factorized / linearized attention？它怎么把 attention 降到线性复杂度，代价是什么？

## A
**一句话：** 把 softmax 换成一个核特征映射 φ，利用矩阵乘法的结合律，先算 φ(K)ᵀV（一个 d × d 的小矩阵），再让每个 query 去乘它，从不形成 n × n 的分数矩阵。复杂度从 O(n²d) 变成 O(n·d²)。

```
标准:  O = softmax(Q Kᵀ) V          先算 (n×n)，成本 n²d
线性:  O = φ(Q) (φ(K)ᵀ V)           先算 (d×d)，成本 n·d²
```

**causal 时是一个递归：** 每步更新状态 S 和归一化项 z，输出由 q 去读：
```
S_t = S_{t−1} + φ(k_t) v_tᵀ        # d × d 的状态
z_t = z_{t−1} + φ(k_t)
o_t = φ(q_t)ᵀ S_t / (φ(q_t)ᵀ z_t)
```
所以推理时不需要 KV cache，只留一个固定大小的状态：每个新 token 的成本和已有长度无关。训练时又可以按块并行。

```mermaid
flowchart TD
  A[softmax] --> B[n×n 分数]
  A2[linear] --> C[d×d 状态]
  C --> D[固定大小 无 KV cache]
  B --> E[精确 可尖锐]
  C --> F[压缩 有损]
```

**代价：**
- 固定大小的状态要装下整段历史，d × d 是有限的，所以无法精确存下很多互不相关的 key-value，检索类任务（找一个具体句子）会掉。
- softmax 能把概率集中在一两个 token 上（很尖）；核近似很难产生这么尖的分布。
- 一些核数值上不稳定；在 n 不大时，它比稠密 attention 更差。

**Staff 层：**
- 节省只在 n ≫ d 时才有：n/d 是理论加速比。head 维度 d = 128、n = 128K 时是 1,000 倍；但 n = 4K 时只有 32 倍，还没算 kernel 的常数。
- 实际上稠密 attention 有 FlashAttention 这种高度优化的 kernel，线性 attention 在中等长度上常常跑不过它，所以纯线性 attention 很少单独上线；它主要作为混合架构里的一部分，或进入 SSM 家族（状态递归就是同一个思路）。
- Performer（随机特征近似 softmax 核）是早期代表；RetNet、GLA 这些是后来加了衰减或门控的版本，用来提高状态的选择性。
