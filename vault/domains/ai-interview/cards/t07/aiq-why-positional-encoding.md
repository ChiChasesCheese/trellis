---
id: aiq-why-positional-encoding
node: t07.positional-encoding
type: qa
step: 1
tags: [面试题, aiei::7.13, aiei::14.5]
---
## Q
**Positional encoding · 为什么需要**｜面试题 · 必会

Transformer 为什么需要 positional encoding？它对长上下文为什么这么关键？

## A
**一句话：** self-attention 只看 token 的**内容**，不看**位置**：打乱输入顺序，输出只是跟着同样被打乱。「猫追狗」和「狗追猫」词一样、顺序不同，没有位置信息就无法区分。所以要把位置注入模型；而一个模型能不能用好比训练更长的输入，主要由位置编码的方式决定。

```
Attention(P·X) = P·Attention(X)      P：任意的重排矩阵（permutation）
```

这叫 permutation equivariant（等变）：每个 token 的 q、k、v 只由它自己的向量算出，权重只取决于内容的相似度，哪个 token 排在第几位没有出现在公式里。RNN 没这个问题，因为它逐个读，顺序就是计算本身。

**注入位置的两种位置：**
- 加在输入：位置向量和 token embedding 相加，只在第一层加一次（absolute）。
- 加在 attention 里：改 q、k 或直接改分数，每一层都带位置信息（relative、RoPE、ALiBi）。

**对长上下文的影响：**
- 模型在训练长度内见过的位置才可靠。learned absolute 的位置表只有训练长度那么多行，超出就没有向量可用。
- 其他方法超出训练长度时也会退化：RoPE 在没见过的位置上会出现没见过的旋转角度，需要插值或改频率。
- 所以「上下文能扩多长」几乎等价于「位置编码怎么扩」，后面的 RoPE、ALiBi 两张卡就是围绕这个问题。

**Staff 层：**
- decoder-only 模型有 causal mask，**不加位置编码也能学到一定的位置信息**：第 i 个 token 恰好看 i 个位置，softmax 的平均里隐含了计数。实验里 NoPE（不加位置编码）的小模型在一些任务上长度泛化并不比常见方案差，不过没有成为主流，大模型仍依赖显式位置编码。
- 位置编码影响的是**表示和检索**，不是算力：它不改变 O(n²) 的成本。
- 评估长上下文能力时，把同一条关键信息（needle，藏进长文本里的一句事实）放在不同位置再提问，看召回率随位置的曲线；曲线中间凹下去往往是位置训练不足的信号。
