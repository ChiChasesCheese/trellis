---
id: aiq-low-rank-attention
node: t14.linearized-low-rank-attention
type: qa
step: 2
tags: [面试题, aiei::14.15]
---
## Q
**Low-rank attention · Linformer**｜面试题 · 必会

什么是 low-rank / projection-based attention？Linformer 怎么做，为什么它不适合做自回归的 LLM？

## A
**一句话：** 假设 n × n 的 attention 矩阵有效秩很低、有大量冗余，那就先把 K 和 V 在序列维度上从 n 压到 k（k ≪ n），再做 attention：分数矩阵变成 n × k，成本从 O(n²d) 降到 O(n·k·d)。

```
K′ = E K     # E: k × n，沿序列维度投影，K′: k × d
V′ = F V
O  = softmax(Q K′ᵀ / √d) V′      # 分数矩阵 n × k
```

k 是精度和速度的旋钮：k 越小越快，丢的细节越多。

```mermaid
flowchart TD
  A[K V 长度 n] --> B[投影 E F]
  B --> C[K′ V′ 长度 k]
  C --> D[Q 对 k 个槽打分]
  D --> E[输出 n 个位置]
```

**失败模式：** 压缩误差。投影把 n 个 token 的信息混进 k 个槽，需要「找回很久以前的那一句话」这种内容寻址检索时会糊掉。

**Staff 层：**
- 它对 decoder LLM 不合适，原因有两个：第一，E 是 k × n 的固定矩阵，长度被写死，变长输入要截断或补齐；第二，投影沿整个序列混合，位置 t 的 K′ 会包含未来 token 的信息，破坏 causal 的前提（训练时泄漏答案）。要做 causal 只能改成分块压缩，复杂度和实现都变麻烦。
- 所以它主要出现在 encoder（定长输入）里，LLM 里更常见的压缩是 MLA 这种沿「通道」维压缩 KV（隐向量），不改序列维。
- 与 linearized attention 的区别：linearized 是改了 softmax，序列维不动，推出递归；low-rank 保留 softmax，但把序列压短。两类都是近似，失败都在「尖锐检索」。
