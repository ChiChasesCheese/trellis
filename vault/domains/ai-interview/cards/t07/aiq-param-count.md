---
id: aiq-param-count
node: t07.weight-tying-parameter-counting
type: qa
step: 2
tags: [面试题, aiei::7.20]
---
## Q
**参数量 · 现场估算一个 decoder-only**｜面试题 · 必会

给你层数 L、隐藏维度 d、词表 V、FFN 中间维度 h，怎么估算一个 decoder-only transformer 的参数量？用 LLaMA-7B 验证。

## A
**一句话：** 每层 = attention 4d² + FFN（标准 2·d·h，SwiGLU 是 3·d·h）+ 两个 norm 的 2d；再加 embedding V·d（不绑就是 2·V·d）。

```
每层 attention = Wq + Wk + Wv + Wo = 4·d²           (MHA)
每层 FFN       = 3·d·h  (SwiGLU)   或  2·d·h  (标准)
每层 norm      = 2·d                                # 两个 RMSNorm 的 γ
总量 ≈ L·(4d² + 3dh + 2d) + 2·V·d (+ d)             # 最后一个 norm 的 d
```

**LLaMA-7B 验算**（L = 32, d = 4096, h = 11008, V = 32000）：

| 部分 | 参数 |
|---|---|
| attention / 层 | 4·4096² = 67.1M |
| FFN / 层 | 3·4096·11008 = 135.3M |
| 每层合计 | 202.4M |
| 32 层 | 6.476B |
| embedding + LM head | 2·32000·4096 = 262M |
| 总计 | 6.738B |

和公开的 6.7B 吻合。

**口算捷径：** 每层约 12d²（attention 4d² + FFN 8d²），所以 N ≈ 12·L·d² + 2Vd。LLaMA-7B：12·32·4096² = 6.44B，加 0.26B 得 6.70B，误差不到 1%。

**GQA 的修正：** attention 的 Wk、Wv 从 d×d 变成 d×(KV 头数·头维度)。LLaMA-3 8B：L = 32、d = 4096、h = 14336、32 个 query head、8 组 KV、V = 128,256，代入得 8.03B，与公开值一致；其中 embedding + LM head 占 1.05B。

**Staff 层：**
- N 一旦知道，其他估算全来了：权重 bf16 约 2N 字节（8B → 16 GB）；训练一个 token 约 6N FLOPs，推理约 2N；Adam 混合精度训练每个参数约 16 字节（bf16 权重和梯度、fp32 主权重和两个动量），8B 模型就是 128 GB，还没算激活。
- MoE 要分清总参数和激活参数：Mixtral 8×7B 总共约 46.7B，每个 token 只用 12.9B；显存按总量算，每 token 的算力按激活量算。
- 不要忘了 norm、bias 和位置编码这类小项，但它们加起来远小于 1%，面试中说「忽略」并给出理由即可。
