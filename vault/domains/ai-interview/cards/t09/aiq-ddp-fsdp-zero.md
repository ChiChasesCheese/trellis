---
id: aiq-ddp-fsdp-zero
node: t09.ddp-fsdp-zero
type: qa
step: 2
tags: [面试题, aiei::9.19]
---
## Q
**DDP vs FSDP vs ZeRO · 区别与选型**｜面试题 · 必会

DDP、FSDP 和 ZeRO 有什么区别？各自什么时候用？

## A
**一句话：** 都是数据并行，区别在于模型状态是复制还是分片。DDP 全复制；ZeRO（DeepSpeed 提出）分三级逐步分片 optimizer 状态、梯度、权重；FSDP 是 PyTorch 的原生实现，完全分片的模式相当于 ZeRO-3。

设 Ψ=参数量，混合精度 Adam 每参数 16 字节（权重 2 + 梯度 2 + optimizer 12），N=卡数：

| 方案 | 每卡显存 | 7.5B、N=64 时 |
|---|---|---|
| DDP | 16Ψ | 120 GB |
| ZeRO-1（分片 optimizer 状态） | 4Ψ + 12Ψ/N | 31.4 GB |
| ZeRO-2（再分片梯度） | 2Ψ + 14Ψ/N | 16.6 GB |
| ZeRO-3（再分片权重） | 16Ψ/N | 1.9 GB |

| 对应关系 | FSDP 模式 |
|---|---|
| ZeRO-2 | SHARD_GRAD_OP |
| ZeRO-3 | FULL_SHARD |
| 节点内分片、节点间复制 | HYBRID_SHARD（HSDP） |

- **通信：** DDP 和 ZeRO-1/2 每步总量约 2Ψ（相当于一次 all-reduce）；ZeRO-3 要多 gather 一遍权重，约 3Ψ，即 1.5 倍。
- **选型：** 状态放得下 → DDP，最简单、最快。放不下 → FSDP 或 ZeRO-3，PyTorch 生态用 FSDP；DeepSpeed 生态、需要 CPU/NVMe offload 用 ZeRO。

**Staff 层：**
- 这些数字只算模型状态，不含 activation 和通信 buffer；ZeRO-3 在 64 卡上状态只有 1.9 GB，并不意味着能训无限大的模型，activation 和每层 gather 的瞬时权重才是新瓶颈。
- 带宽决定分片到什么程度：ZeRO-3 每层都要跨所有卡 gather，节点间带宽低时会拖慢，所以大集群常用 HSDP，在节点内全分片，节点间只做梯度 all-reduce。
- ZeRO-1 几乎白拿：通信量不变，optimizer 状态占了 16 字节里的 12 字节，所以它是 3D 并行里数据并行维度的默认选择。
