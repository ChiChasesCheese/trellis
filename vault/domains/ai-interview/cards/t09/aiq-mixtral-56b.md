---
id: aiq-mixtral-56b
node: t09.moe-routing
type: qa
step: 2
tags: [面试题, aiei::2.13]
---
## Q
**Mixtral 8x7B · 56B 参数对吗**｜面试题 · 必会

Mixtral 8x7B 经常被说成「56B 参数」。这对吗？它实际的总参数和激活参数是多少？

## A
**一句话：** 不对。8×7B 把共享部分算了 8 遍：MoE 只复制 FFN，attention、embedding 全部共享。Mixtral 8x7B 总共约 46.7B 参数，每个 token 激活约 12.9B。

配置：32 层，hidden h=4,096，FFN 中间维度 14,336（SwiGLU，3 个矩阵），32 个 head（8 个 KV head，每个 128 维），词表 32,000，每层 8 个 expert，top-2。

| 部分 | 计算 | 参数 |
|---|---|---|
| 一个 expert | 3 × 4,096 × 14,336 | 176.2M |
| 全部 expert | 176.2M × 8 × 32 层 | 45.1B |
| attention | (2×4,096² + 2×4,096×1,024) × 32 层 | 1.34B |
| embedding + 输出 | 2 × 32,000 × 4,096 | 0.26B |
| **总计** | | **46.7B** |
| **激活（top-2）** | 2 个 expert：11.3B + 1.6B 共享 | **12.9B** |

- 每 token 的 FLOPs 约等于一个 12.9B 的 dense 模型，而不是 56B、更不是 46.7B。
- 显存按总参数算：BF16 约 93.4 GB，一张 80 GB 卡装不下，要 2 张；INT4 约 23 GB，单卡可以。

**Staff 层：**
- 命名里的 8x7B 是「每层 8 个 expert，每个 expert 的 FFN 大小和 Mistral 7B 的 FFN 相同」，不是八个独立的 7B 模型；Mixtral 的 expert 是在每一层里各有一组。
- 容易再错一层：KV cache 只和 attention（32 层、8 个 KV head）有关，和 expert 数无关，所以 Mixtral 的 KV cache 与同层数的 7B dense 一样大。
- 同类算账用来识别宣传口径：看到「X 个 expert，每个 Y B」先问是不是共享了 attention，再用 总 = 共享 + E × expert、激活 = 共享 + k × expert 自己算。
