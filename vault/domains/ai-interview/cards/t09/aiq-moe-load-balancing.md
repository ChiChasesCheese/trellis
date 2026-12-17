---
id: aiq-moe-load-balancing
node: t09.moe-load-balancing-expert-collapse
type: qa
step: 1
tags: [面试题, aiei::2.14, aiei::9.26]
---
## Q
**MoE 训练 · 负载均衡与 expert collapse**｜面试题 · 必会

训练 MoE 的主要工程难点是什么？什么是 expert collapse，怎么防止？expert 真的会各有专长吗？

## A
**一句话：** 难点是让 token 均匀分到各个 expert。router 有「富者愈富」的倾向：早期稍好的 expert 分到更多 token、学得更好、被选得更多，最终多数 expert 没人用（expert collapse），白占显存；而硬件上，最忙的那张卡决定整步速度。靠辅助的负载均衡 loss 和容量上限来防。

**辅助 loss（Switch Transformer）：**

```
L_aux = α · E · Σᵢ fᵢ · Pᵢ
fᵢ = 实际分给 expert i 的 token 比例（不可导）
Pᵢ = router 给 expert i 的平均概率（可导）
```

- 完全均匀时 fᵢ = Pᵢ = 1/E，L_aux = α；E=8 时如果所有 token 和概率都在一个 expert，L_aux = 8α。梯度从可导的 Pᵢ 传回 router，把概率从热门 expert 拉走。
- α 常取 0.01：太小防不住塌缩；太大，router 为了均衡而不是为了好用而分配，伤害质量。
- **capacity factor：** 每个 expert 一批最多收 cf × k × T/E 个 token，超出的丢弃（只走残差）或溢出到别处，这是硬上限。

| 问题 | 手段 |
|---|---|
| 塌缩 | 辅助 loss、噪声、更小的 router 学习率 |
| 单卡过载 | 容量上限、设备级均衡 loss |
| 路由不稳定 | router 用 FP32、z-loss |
| 通信重 | 分层路由、通信与计算重叠 |

**专长：** 有倾向、没有清晰分工。Mixtral 的分析里路由更像是语法和位置驱动的，而非按话题分；均衡 loss 保证「人人有活干」，不保证「干不同的活」。

**Staff 层：**
- 均衡 loss 的梯度会和语言建模的梯度打架，α 就是这场交易的价格；这是后来有人完全不用辅助 loss、改用路由偏置的原因。
- 有两种统计口径：每个序列内均衡 vs 整个全局 batch 内均衡。按序列均衡会逼着每条短序列都用满所有 expert，限制了 expert 按内容专精；放宽到全局 batch 通常对质量更友好。
- 监控每层每个 expert 的 token 占比，画成热图；某个 expert 的占比持续低于均匀值的 1/10 就是塌缩在发生。
