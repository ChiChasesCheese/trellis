---
id: aiq-kv-architecture-scaling
node: t13.mqa-gqa-mla
type: qa
step: 3
tags: [面试题, aiei::7.28, aiei::14.16]
---
## Q
**KV cache · 大小怎么随架构变**｜面试题 · 必会

KV cache 的大小由哪几个量决定？MHA、GQA、MQA、MLA、sliding window 分别改了其中哪一个？给一个 7B 级模型的配置算一次。

## A
**一句话：** KV 字节 = 2 × 层数 × 序列长度 × KV head 数 × head 维度 × 每数字节数。各种架构各动其中一项：GQA / MQA 减 KV head 数，MLA 用 latent 取代「头数 × 头维度」，sliding window 限制序列长度，KV 量化减每数字节数。

| 方案 | 动的量 | 缩减 |
|---|---|---|
| GQA | KV head 数 | H / G，如 64 → 8 是 8 倍 |
| MQA | KV head 数降到 1 | H 倍 |
| MLA | 每 token 的缓存维度 | 看设计，V3 对比 LLaMA-70B 约 4.7 倍 |
| Sliding window | 序列长度 | 超过窗口 W 的部分不再增长 |
| KV 量化 | 每数字节数 | FP16 → FP8 减半 |

**算一个 32 层、32 个 head、head 维度 128 的 7B 模型，4K 上下文，FP16：**
- MHA（32 个 KV head）：2 × 32 × 32 × 128 × 2 B = 524,288 B = 512 KiB/token，4K 序列约 2.1 GB。
- GQA（8 个 KV head）：128 KiB/token，4K 序列约 0.54 GB。
- MQA（1 个 KV head）：16 KiB/token，4K 序列约 0.07 GB。

**Staff 层：**
- 这些是训练时定好的设计，不是推理时的旋钮；推理侧能动的只有精度、长度（截断、sliding window）和内存管理。
- sliding window 把 cache 封顶，但模型看不到窗口之外的 token；有的模型只在部分层用窗口，其余层仍是全注意力，这样总 cache 没有封顶，要按层分别算。
- 估算 cache 时最容易漏的是：K 和 V 两份（乘 2）、batch 里每条序列各一份、用的是 KV head 数而不是 query head 数。
