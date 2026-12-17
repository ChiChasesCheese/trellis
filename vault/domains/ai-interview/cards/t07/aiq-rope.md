---
id: aiq-rope
node: t07.rope
type: qa
step: 2
tags: [面试题, aiei::7.15, aiei::14.7]
---
## Q
**RoPE · 原理与为什么赢**｜面试题 · 必会

RoPE（Rotary Position Embedding）怎么编码位置？为什么 2023 年以后几乎所有开源 LLM 都用它？

## A
**一句话：** 把 query 和 key 的向量两维一组，按「位置 × 频率」旋转一个角度。两个旋转后的向量做点积，结果只取决于两个 token 的**相对距离**。

**机制：**
- 第 i 组维度的频率 θᵢ = base^(−2i/d)，base 通常是 10,000（LLaMA 3 改成 500,000）。
- 位置 m 的 q 旋转 m·θᵢ，位置 n 的 k 旋转 n·θᵢ。两个旋转一抵消，点积只和 n − m 有关。
- 只转 q 和 k，不转 v：位置信息只需要影响 attention 分数，v 携带的内容不用动。
- 高频的维度区分相邻几个 token 的先后；低频的维度转得很慢，负责远距离。

**为什么赢：**

| 特点 | 意义 |
|---|---|
| 不加参数 | 只是一个固定的旋转 |
| 每层 attention 都转一次 | 位置信号不会随层数变淡（absolute embedding 只在输入层加一次） |
| 只看相对距离 | 训练时没见过的绝对位置也能泛化一部分 |
| 改频率就能扩上下文 | PI、NTK-aware、YaRN 都是改 θ，再做少量 continued pretraining |

**Staff 层：** 直接用超过训练长度的位置会崩：低频维度会转到训练时没见过的角度。扩上下文的三种做法：
- **PI（position interpolation）：** 把位置整体压缩，相邻 token 也一起被压，近处的分辨率会下降。
- **NTK-aware：** 改 base，高频的维度几乎不动。
- **YaRN：** 按频率分段处理，再给 attention 加一个温度修正。

能接受多长的输入，不等于真能用这么长：扩完一定要测有效长度。
