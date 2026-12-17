---
id: aiq-activation-checkpointing
node: t09.activation-checkpointing-gradient-accumulation
type: qa
step: 1
tags: [面试题, aiei::9.9]
---
## Q
**Activation checkpointing · 存什么、重算什么**｜面试题 · 必会

什么是 activation checkpointing（也叫 gradient checkpointing）？什么时候必须开？保存什么、重算什么？代价是多少？

## A
**一句话：** forward 时只保存少数边界处的 activation（通常是每层的输入），其余丢掉；backward 走到某段时，从最近的边界重新跑一遍这段的 forward 再求梯度。用约 1/3 的额外算力换掉绝大部分 activation 显存，结果不变。

- **算力账：** 一次训练 step = forward 1 份 + backward 2 份 = 3 份；多重算一遍 forward 变成 4 份，总计算多 33%。MFU 不计重算，所以开了 checkpointing 后 HFU（含重算的利用率）= MFU × 4/3。
- **显存账（7B 级，s=4,096，b=1，FlashAttention，16 位）：** 每层 activation 约 34·s·b·h = 0.57 GB，32 层 18.3 GB；checkpoint 后只存层输入 2·s·b·h = 33.6 MB × 32 = 1.07 GB，再加重算当前层时的 0.57 GB，约 1.64 GB。
- **何时必须：** 状态分片后 activation 仍超出显存，常见于长序列、大 batch、很深的模型。如果显存够，不要开，白白损失三分之一算力。

**粒度选择：**

| 粒度 | 重算量 | 省显存 |
|---|---|---|
| 每层 | 每层 forward 一遍 | 最多 |
| 每 k 层 | 同样总量，但段内要全存 | 中，k≈√层数时最省 |
| selective | 只重算 attention 内部 | 省得多、成本很小 |

**Staff 层：**
- selective recomputation 的思路是：activation 里占显存最多的往往是 attention 分数这类「存起来大、重算起来便宜」的量，只重算它们；Megatron 的论文报告显存降到约 1/5，重算开销比全量重算少 90% 以上。用 FlashAttention 后这部分本来就不存，所以全量 checkpoint 的收益也比旧文章小。
- 随机性要保存：dropout 的 mask 在重算时必须和第一次相同，框架会存/恢复 RNG 状态；自己写自定义算子时漏掉这一点会让梯度静默出错。
- 和其他手段的搭配顺序：先 FlashAttention，再 ZeRO/FSDP（把优化器状态、梯度、权重分摊到各卡）分状态，再 selective checkpoint，最后才是全量 checkpoint。

<details class="pt" markdown="1"><summary>追问</summary>

- **checkpoint 改变梯度吗？** 数学上不变，浮点上可能因为重算时的算子融合有微小差异。

</details>
