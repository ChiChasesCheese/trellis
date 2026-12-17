---
id: aiq-jamba
node: t14.hybrid-ssm-attention-hybrid-architectures
type: qa
step: 2
tags: [面试题, aiei::7.26]
---
## Q
**Jamba · hybrid 的一个实例**｜面试题 · 追问

Jamba 这类 hybrid 架构具体怎么搭？它的 KV cache 比纯 Transformer 小多少，你怎么验算？

## A
**一句话：** Jamba（AI21，2024）把 Mamba 层、Transformer attention 层和 MoE 交错：每 8 层一个 block，里面 1 层 attention 加 7 层 Mamba，隔层把 FFN 换成 MoE。结果是总参数约 52B，每 token 激活约 12B，上下文 256K，KV cache 只占同级 Transformer 的零头。

```mermaid
flowchart TD
  A[一个 block 8 层] --> B[7 层 Mamba]
  A --> C[1 层 attention]
  B --> D[隔层 MoE FFN]
  C --> D
  D --> E[共 4 个 block 32 层]
```

**KV cache 验算：**
- 只有 attention 层才有 KV：32 层里只有 4 层。
- 每个 attention 层每 token：2（K 和 V）× 8 个 KV head × 128 维 × 2 字节（FP16）= 4,096 B。
- 256K token（262,144）：4 层 × 4,096 B × 262,144 ≈ 4.3×10⁹ B，即约 4 GiB。
- 对比一个 32 层、MHA（每层 32 个 head × 128 维）的 7B 级 Transformer：32 层 × 2 × 4,096 × 2 B × 262,144 ≈ 137 GB（128 GiB），差约 32 倍：8 倍来自 attention 层少，4 倍来自 GQA。

**为什么这样搭：**
- Mamba 层省 KV 且线性扫描，负责大部分的信息传递。
- 少量 attention 层保留精确检索和 in-context learning；纯 Mamba 在这类能力上明显不足。
- MoE 在不增加每 token 计算量的前提下加参数：52B 总参数里每 token 只用约 12B。再加上 KV 很小，8 位量化后单张 80 GB 卡就能跑十几万 token 的上下文。

**Staff 层：**
- 阅读这类数字时要看分母：比较的是 KV cache 容量，不是质量或吞吐。Mamba 层的状态是固定大小，每条请求还要多存一份，但很小，和 KV 比可以忽略。
- 部署风险：框架对 hybrid 的支持（状态缓存、prefix caching、continuous batching 的调度）不如纯 Transformer 完善；上线前要实测吞吐和并发，而不是直接信理论值。
