---
id: aiq-absolute-vs-relative
node: t07.positional-encoding
type: qa
step: 3
tags: [面试题, aiei::14.6]
---
## Q
**Absolute vs relative · 位置编码的两种思路**｜面试题 · 追问

absolute 和 relative positional encoding 有什么区别？各自的利弊是什么？

## A
**一句话：** absolute 告诉模型「你是第 37 个 token」；relative 告诉模型「你在我前面 3 个」。语言里关系往往只取决于距离，所以 relative 泛化得更好，代价是实现要改 attention。

```
absolute:  输入 = token_embedding + P[pos]               # P 是一张表或固定函数
relative:  score(i, j) = q_i·k_j / √d  +  b[ i − j ]     # 偏置只依赖距离
```

| | Absolute | Relative |
|---|---|---|
| 编码什么 | 每个 token 的绝对下标 | 每对 token 的距离 |
| 加在哪 | 输入，一次 | attention，每层 |
| 平移不变 | 否 | 是 |
| 超出训练长度 | 没见过的下标 | 没见过的大距离，取决于做法 |

**平移不变是什么意思：** 同一句话放在序列开头，或者搬到第 5000 个位置，relative 看到的 token 之间距离不变，attention 模式完全一样；absolute 下两处的输入向量不同，模型必须在每个位置分别学会同样的东西。

**Staff 层：**
- relative 要把 (i, j) 这对信息放进打分。最直接的做法是给每个 head 存一个 n×n 的偏置矩阵，既占显存又不好和 FlashAttention 融合；RoPE 把距离藏进 q、k 的旋转里，不需要显式的 n×n 矩阵，所以赢了。
- 对 KV cache 友好吗：RoPE 里 K 在写入缓存之前就按自己的位置旋转好，之后不用再改；relative bias 要对当前 query 位置重新算偏置。
- relative 方法丢掉了「我是不是第一个 token」这个绝对信息，decoder 靠 causal mask 仍能恢复（第一个 token 只能看见自己）；模型也会把开头 token 当作 attention sink（很多 head 把多余的权重倒在第一个 token 上，它几乎不携带内容，只起「泄压阀」作用），这是多数 LLM 里看到的现象。
- absolute 也能学出相对信息（用两个位置向量的差），只是要靠训练去发现，没有结构上的保证。
