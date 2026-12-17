---
id: aiq-ssm-vs-transformer
node: t14.ssm-mamba
type: qa
step: 3
tags: [面试题, aiei::7.25]
---
## Q
**Mamba vs Transformer · 怎么选**｜面试题 · 追问

Mamba 这类 SSM 和 Transformer 相比，在训练、推理、显存和能力上各有什么差别？什么场景你会选 SSM？

## A
**一句话：** Transformer 用显存（KV cache）换取对全部历史的精确访问；SSM 用固定大小的状态换取与长度无关的成本，但历史是压缩的。所以 SSM 赢在极长序列和流式场景，Transformer 赢在精确检索和 in-context learning。

| 维度 | Transformer | Mamba |
|---|---|---|
| 训练 | n²，并行 | n，并行扫描 |
| decode | 每步 O(n) | 每步 O(1) |
| 显存 | KV 随 n 增 | 固定状态 |
| 精确取回 | 强 | 弱 |

**算一笔显存账：** 以约 2.8B 的 Mamba（d_model = 2,560、64 层、expand = 2、状态维度 N = 16）为例，每层状态约 5,120 × 16 个数，64 层、FP16 合计约 10 MB，序列多长都是它。同量级的稠密 MHA Transformer（32 层、d = 3,072）每 token 的 KV 是 2 × 32 × 3,072 × 2 B ≈ 393 KB，4K token 就要约 1.6 GB，是前者的 150 多倍，且继续线性增长。

**选择：**
- 选 SSM / 线性类：流式处理（音频、传感器、基因序列）、超长序列且只需粗粒度信息、部署在显存紧的设备上。
- 选 Transformer：要精确引用原文、多针检索、复杂 in-context 学习的任务，生态与工具链也成熟得多（FlashAttention、vLLM 等都为它优化）。
- 两者都要：混合架构。

**Staff 层：**
- 比较要同口径：SSM 的 decode 每步是 O(1)，但 prefill 仍要把整个 prompt 扫一遍，是 O(n)；Transformer 的 prefill 是 O(n²)。两者的差距在 n 很大时才明显，在 4K–8K 并不大。
- 即使是纯 SSM，serving 栈也更复杂：prefix caching 不能像 KV 那样按块共享，要缓存的是某个位置的状态快照；每种推理引擎对 SSM 的支持程度不同，上线前要先确认。
- 经验：很多在 SSM 上看到的「长度外推更好」是因为状态与长度无关，不是因为它「理解」得更好；用 needle 类任务测，往往会发现它在需要精确取回时掉得很快。
