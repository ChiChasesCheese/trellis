---
id: aiq-gqa
node: t13.mqa-gqa-mla
type: qa
step: 1
tags: [面试题, aiei::13.6, aiei::14.17]
---
## Q
**GQA · Grouped-Query Attention**｜面试题 · 必会

什么是 GQA？为什么现在的模型几乎都用它？用 64 个 query head 的模型算一下它省了多少。

## A
**一句话：** 标准 MHA（multi-head attention）里每个 query head 都有自己的 K、V head。GQA 让一组 query head 共用同一个 K、V head，KV head 数从 H 降到 G，KV cache 和每步读取的 KV 字节都缩到 G/H。

```mermaid
flowchart TD
  A[MHA 64 个 KV head] --> B[GQA 8 个 KV head]
  B --> C[MQA 1 个 KV head]
  A -.-> D[cache 最大 质量最好]
  C -.-> E[cache 最小 质量有损]
```

64 个 query head、8 个 KV head（每 8 个 query head 共用一组），head 维度 128，FP16，一层一个 token：

| | KV 字节 | 倍数 |
|---|---|---|
| MHA 64 个 KV head | 2 × 64 × 128 × 2 = 32,768 B | 1× |
| GQA 8 个 KV head | 2 × 8 × 128 × 2 = 4,096 B | 1/8 |
| MQA 1 个 KV head | 512 B | 1/64 |

**为什么成了默认：** 8 倍的 KV 缩减让 128K 上下文和大 batch 服务变得可行，而质量掉得很少；MQA 压缩更狠但质量损失更明显，GQA 取中间点。

**Staff 层：**
- GQA 只缩 KV 的读写，attention 的 FLOPs 不变（query head 数没变）。它的收益主要落在 decode，因为 decode 受带宽限制。
- 它也影响并行：tensor parallelism（把每层权重切到多张卡）按 KV head 切，TP 度数超过 KV head 数（比如 8 个 KV head 上开 TP16）时，KV 要被复制，省下的显存就被吃掉了。
- 已有 MHA 模型可以 uptrain 成 GQA：把同组的 K、V head 做平均池化得到共享的头，再用原训练约 5% 的算力继续训练恢复质量。
- 新架构选 GQA 的 G 是在质量、cache、并行度之间取舍；8 是常见值。
