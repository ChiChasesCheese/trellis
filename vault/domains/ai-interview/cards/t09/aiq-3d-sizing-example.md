---
id: aiq-3d-sizing-example
node: t09.hybrid-parallelism
type: qa
step: 2
tags: [讲解]
---
## Q
**并行配置 · 一个 70B 模型怎么选**｜讲解 · 必会

70B 稠密模型，64 张 80 GB H100（8 节点×8 卡），混合精度 Adam。怎么选并行配置，每卡显存多少？

## A
**一句话：** 先算状态总量，再看哪种切法让每卡状态够小、通信又落在合适的链路上。70B 的状态是 16 × 70B = 1.12 TB，至少要 14 张卡，真正要的是给 activation 留够空间。

假设：BF16 + FP32 master，AdamW，只算模型状态，不含 activation 与碎片。

| 配置 | 每卡状态 | 通信放在哪 |
|---|---|---|
| FSDP 全分片，64 路 | 16×70B/64 = 17.5 GB | 每层 all-gather 跨 8 个节点 |
| TP8 × DP8 + ZeRO-1 | 70B/8 = 8.75B 参数：35 + 13.1 = 48.1 GB | TP 在节点内，DP 梯度跨节点 |
| TP8 × PP2 × DP4 + ZeRO-1 | 4.375B 参数：17.5 + 13.1 = 30.6 GB | TP 在节点内，PP 段间点对点 |

后两行：权重和梯度（2+2 字节）随 TP×PP 切，optimizer 的 12 字节再被 ZeRO-1 切 DP 份。

**选择：**
- 第一行显存最小，但每层的 gather 要跨节点，节点间带宽（约 50 GB/s）比节点内低约 9 倍，易被通信拖慢。
- 第二行没有 pipeline、没有 bubble，但状态 48 GB，留给 activation 的空间只剩约 25–30 GB（扣掉约 10% 碎片）。
- 第三行状态 30.6 GB，空间更宽，也可以开更大的 micro-batch。若全局 batch 为 512 条序列，DP=4，每副本 128 个 micro-batch（每个 1 条），p=2，bubble = 1/(128+1) ≈ 0.8%，几乎无损。

**Staff 层：**
- 这类估算的目的是排除不可能的配置和找出范围，最终要在真机上扫 2–3 个候选配置的 MFU，数字以实测为准。
- 如果序列从 4K 变成 32K，activation 翻 8 倍（FlashAttention 下线性），上面第二行会直接放不下，要转向第三行加 selective checkpointing，或引入 context parallelism。
- 配置里的 PP 段数要整除层数（80 层 / 2 = 40）；不整除要手工平衡，而 embedding 和 LM head 所在的首尾段要少放几层。
