---
id: aiq-decoding-strategies
node: t13.decoding-strategies-decode-time
type: qa
step: 1
tags: [面试题, aiei::13.20]
---
## Q
**Decoding strategies · 怎么选下一个 token**｜面试题 · 必会

模型每一步输出的是整个词表上的概率分布。greedy、beam search、sampling 各自怎么从分布里挑出下一个 token？temperature 到底改了什么？分别适合什么场景？

## A
**一句话：** greedy 每步取概率最大的；beam search 同时保留 k 条候选序列，按整句累计概率选；sampling 按概率抽签。temperature 先把 logits 除以 T 再做 softmax，T 小分布变尖，T 大分布变平。

```mermaid
flowchart TD
  A[logits] --> B[除以 T]
  B --> C[softmax]
  C --> D[top-p 或 min-p 截断]
  D --> E[重新归一化]
  E --> F[抽签得到 token]
```

| 方法 | 做法 | 适合 | 毛病 |
|---|---|---|---|
| greedy | 取 argmax | 抽取、分类 | 重复、单调 |
| beam | 保留 k 条序列 | 翻译、转写 | 开放生成偏泛、重复 |
| sampling | 按概率抽签 | 聊天、写作 | 尾部抽到离谱词 |

**temperature 算一遍：** 某一步前五名概率 0.40、0.25、0.15、0.08、0.05，只看这五个并归一化：

| T | 第 1 名 | 第 5 名 |
|---|---|---|
| 1.0 | 0.43 | 0.054 |
| 0.5 | 0.63 | 0.010 |
| 2.0 | 0.31 | 0.11 |

pᵢ ∝ exp(zᵢ / T) = pᵢ^(1/T)（对原概率归一化即可）。T → 0 等价于 greedy。

**Staff 层：**
- beam search 的整句概率偏爱短句，实现里要做长度归一化；而且大模型聊天里 beam 几乎不用：k 条序列的 KV cache 要乘 k，输出还更泛。
- T = 0 在多数框架里被当成 greedy，但结果也不一定逐字可复现：batch 大小不同会改变 GPU 浮点累加顺序，两个几乎并列的 token 可能翻转。要可复现就固定 seed、固定 batch，甚至用 deterministic kernel。
- 常见起点：代码、抽取、事实问答 T ≈ 0–0.3；通用聊天 0.7 左右；创意写作 1.0 以上。要在自己的评测集上扫一遍，不要照抄。
