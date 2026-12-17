---
id: aiq-moe-router
node: t09.moe-routing
type: qa
step: 3
tags: [面试题, aiei::9.25]
---
## Q
**MoE router · 怎么决定 token 去哪个 expert**｜面试题 · 必会

router 怎样决定每个 token 由哪些 expert 处理？这个离散选择怎么训练？

## A
**一句话：** router 是一个线性层，把 token 向量映射成 E 个分数，取 top-k 个 expert，用这 k 个分数做 softmax 当权重，把 expert 输出加权求和。选哪个是离散的、不可导，但权重是连续的，梯度通过权重传回 router。

```mermaid
flowchart TD
  A[token 向量 h] --> B[线性层 得 E 个分数]
  B --> C[取分数最高的 k 个]
  C --> D[k 个分数做 softmax]
  D --> E[选中 expert 各算一份]
  E --> F[按权重加权求和]
  F --> G[加回残差]
```

- **参数量很小：** Mixtral 的 router 每层只有 4,096 × 8 = 32.8K 参数；router 本身几乎不花算力。
- **为什么梯度能流：** 「选谁」没梯度，但 expert 输出乘了 router 给的权重；权重变，输出变，loss 变，所以 router 学到「这个 token 更适合哪个 expert」。

| 变体 | 做法 | 取舍 |
|---|---|---|
| top-1（Switch） | 每 token 一个 expert | 最省，但没有 expert 之间的组合 |
| top-2 | 两个 expert 加权 | 常用，质量与成本折中 |
| noisy top-k | 打分前加噪声 | 鼓励探索，训练初期减少塌缩 |
| expert choice | 反过来：每个 expert 挑 top 的 token | 天然均衡，但有的 token 可能没人选；自回归解码时不好用 |
| hash routing | 按 token id 哈希 | 没有学习，也没有塌缩，但不自适应 |

**Staff 层：**
- 组合数也是容量，top-2 of 8 只有 28 种组合；DeepSeek-V3 每层 256 个 routed expert 取 8 个，组合数约 4.1×10¹⁴，所以「细粒度 expert」比「少而大」的表达力强得多。
- router 对数值很敏感：它的 softmax 常用 FP32 计算，并加 z-loss 约束 logits 不要过大，否则会出现几乎 one-hot 的路由和训练不稳定。
- 专家专精没有想象中干净：Mixtral 的分析里没有出现明显的主题（领域）分工，路由更多和语法、位置相关（相邻 token 常进同一个 expert）；要看真实路由分布，而不是假设「某个 expert 管数学」。
