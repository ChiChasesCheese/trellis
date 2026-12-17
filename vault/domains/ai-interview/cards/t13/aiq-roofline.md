---
id: aiq-roofline
node: t13.decode-memory-bound-arithmetic-intensity-rooflin
type: qa
step: 2
tags: [面试题, aiei::13.3]
---
## Q
**Arithmetic intensity · roofline**｜面试题 · 必会

什么是 arithmetic intensity？怎么用 roofline model 判断一个操作是算力受限还是带宽受限？拿 prefill 和 decode 各算一次。

## A
**一句话：** arithmetic intensity（算术强度）= 计算量（FLOPs）÷ 读写的字节数。GPU 的「峰值算力 ÷ 带宽」是拐点：强度低于拐点就是带宽受限，高于就是算力受限。

| GPU | 峰值算力（FP16 / BF16） | 带宽 | 拐点 |
|---|---|---|---|
| A100 | 312 TFLOPS | 约 2.0 TB/s | 约 150 FLOPs/byte |
| H100 | 989 TFLOPS | 3.35 TB/s | 约 295 FLOPs/byte |

**算一个 4096×4096 的 FP16 权重矩阵：**
- 读权重：4096² × 2 B = 33.5 MB。
- 乘 N 个 token：FLOPs = 2 × N × 4096²。
- 强度 = 2N·4096² ÷ 2·4096² ≈ **N**。
- prefill 1,024 个 token：强度 ≈ 1,024，远高于 150 → 算力受限。
- decode 1 个 token：强度 ≈ 1 → 带宽受限，算力 99% 在等数据。

**Staff 层：**
- decode 的强度约等于 batch 里同时生成的序列数。在 A100 上要把 batch 开到 150 条左右，decode 才接近算力上限，这就是 batching 能把吞吐提高几十倍的原因。
- batch 能开多大受 KV cache 的显存限制，所以吞吐优化最后往往落到「怎么省 KV 显存」。
- 这里只算了权重。真实 decode 还要读 KV cache，长上下文时 KV 的字节数会超过权重，强度更低。
