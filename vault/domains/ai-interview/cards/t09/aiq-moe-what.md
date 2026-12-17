---
id: aiq-moe-what
node: t09.moe-routing
type: qa
step: 1
tags: [面试题, aiei::2.12, aiei::9.24]
---
## Q
**MoE · 它解决什么问题**｜面试题 · 必会

什么是 Mixture of Experts？它解决什么问题，为什么比同样参数量的 dense 模型便宜？

## A
**一句话：** 把 transformer 里的 FFN 换成 E 个并行的小 FFN（expert）加一个 router，每个 token 只走其中 k 个。总参数量（容量）随 E 增长，每 token 的计算只随 k 增长，两者脱钩。

| | dense | MoE |
|---|---|---|
| 每个 token 用 | 全部参数 | attention + router + k 个 expert |
| 总参数 | N | 约 E/k 倍的 FFN 部分 |
| 每 token FLOPs | 2N | 2 × 激活参数 |
| 显存 | N | **全部**参数都要驻留 |

- FFN 占 transformer 参数的约 2/3，所以只替换 FFN 就能把总量放大数倍；attention 和 embedding 仍是共享的 dense 部分。
- 「脱钩」是理论上的：所有 expert 都得放在显存里，token 之间还要分发到不同的卡，所以实际收益被显存和通信吃掉一部分。
- 质量上，MoE 大致落在「同激活参数的 dense」和「同总参数的 dense」之间：比前者强很多，但一般不如后者；换来的是同样训练 FLOPs 下更低的 loss。

**Staff 层：**
- 看 MoE 要问两个问题：每 token 的 FLOPs（看激活参数）和能不能装下（看总参数）。比较两个模型时，只报「参数量」的说法是不完整的。
- 它是训练算力受限时的杠杆：同样的 FLOPs，MoE 学到的比 dense 多；但如果显存或互联是瓶颈，MoE 反而更贵。
- 2026 年的公开前沿模型大多是 MoE（例如 DeepSeek-V3 总 671B、激活约 37B，Qwen3-235B-A22B），不再是特例。
