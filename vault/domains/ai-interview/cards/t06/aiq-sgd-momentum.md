---
id: aiq-sgd-momentum
node: t06.gradient-descent-sgd-momentum
type: qa
step: 3
tags: [面试题, aiei::6.13]
---
## Q
**SGD 的问题与 momentum**｜面试题 · 必会

基本的 SGD 有什么问题？Momentum 是怎么改善的？

## A
**一句话：** Loss 曲面往往在一个方向很陡、另一个方向很平：SGD 在陡的方向来回震荡，在平的方向爬得慢。Momentum 保留一个**速度** `v`，累积过去的 gradient：`v ← β·v + g`，`θ ← θ − η·v`，β 通常 0.9。方向一致的分量被叠加，来回抵消的分量被削掉。

**数字例子（β = 0.9）：**

| 情形 | 每步 gradient | v 的变化 |
|---|---|---|
| 来回震荡 | +1, −1, +1, −1 | 1, −0.1, 0.91, −0.181 |
| 方向一致 | 一直 +1 | 趋向 1/(1−β) = 10 |

震荡方向的速度只剩原来的零头，一致方向的速度是单步 gradient 的约 10 倍。所以 momentum 既抑制震荡，又在平坦方向加速；同时有效步长被放大，用了 momentum 要相应减小 η。

**SGD 的几个毛病：**
- 对 η 敏感：太大发散，太小太慢。
- 各参数方向的尺度不同时，只有一个全局 η，没法对每个方向合适。
- 在鞍点（gradient 为 0 却不是最低点的位置）附近很慢。

**Staff 层：**
- 高维 loss 曲面上，大量局部极小点并不是主要障碍，鞍点和病态条件（各方向曲率相差很大）才是；momentum 的价值主要是后者和降低 mini-batch 噪声，“冲出局部极小”的说法偏口语。
- Nesterov momentum：先按速度走一步，在**走完之后的位置**算 gradient，对曲率变化更敏感，是常见的小改进。
- LLM 预训练基本不用纯 SGD + momentum，因为不同参数组（embedding、attention、FFN）的 gradient 尺度差别大，需要自适应步长，这正是 Adam 解决的。
