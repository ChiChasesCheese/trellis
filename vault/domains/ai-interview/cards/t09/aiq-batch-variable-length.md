---
id: aiq-batch-variable-length
node: t09.batching-loss-mask
type: qa
step: 1
tags: [面试题, aiei::9.3]
---
## Q
**变长序列 · 怎么高效组 batch**｜面试题 · 必会

一个 batch 里的序列长度差很多。怎么组 batch 才不浪费算力？

## A
**一句话：** 浪费来自 padding（用占位 token 补齐到同一长度，这些位置的算力白花）。从轻到重有四招：动态 padding、按长度分桶、按 token 数组 batch、packing（把多条短序列拼进同一个窗口）。

先量化浪费：4 条序列长 120、300、900、2,000，全部补到 2,000，有效 token 占 3,320 / 8,000 = 41.5%，一半以上的算力算的是 padding。如果全局固定补到 2,048，而平均长度只有 300，浪费 85%。

| 方法 | 做法 | 注意 |
|---|---|---|
| 动态 padding | 只补到本 batch 最长 | 一条长样本仍会拖累整批 |
| 分桶 | 长度相近的放一个 batch | 打乱范围变小，可能引入长度偏置 |
| token 预算 | 每 batch 不超过 N 个 token | 每步样本数不同，loss 要按 token 平均 |
| packing | 多条拼成一个窗口 | 要处理跨文档的 attention 和 loss |

- **packing 的坑：** 拼在一起后，后一篇文档能 attend 到前一篇，等于给它看了不相关的内容。预训练里不少团队直接接受这点；要严格隔离，就用 FlashAttention 的 varlen 接口，传 cu_seqlens（每条子序列的起止位置）做块对角的 attention，同时重置位置编码。
- **hardware-friendly：** 长度补到 8 或 64 的倍数，让矩阵乘用上 tensor core 的高效形状。

**Staff 层：**
- pretraining 里最优解通常是 packing 到固定长度，因为它同时给出固定的张量形状（利于编译和显存规划）和零 padding。变长 batch 只在 SFT 和推理评测里常见。
- 按 token 预算组 batch 时，loss 必须是「所有 token 的和 ÷ 有效 token 总数」，不是「每条样本的均值再平均」，否则短样本的单个 token 权重被放大。
- 分桶会让相邻 step 的长度分布和全局不同，所以要在桶之间打乱，并在监控里看 loss 与 batch 平均长度是否相关。
