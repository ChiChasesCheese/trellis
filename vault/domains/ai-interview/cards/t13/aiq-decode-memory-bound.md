---
id: aiq-decode-memory-bound
node: t13.decode-memory-bound-arithmetic-intensity-rooflin
type: qa
step: 1
tags: [面试题, aiei::13.2]
---
## Q
**Decode · 为什么 memory-bound**｜面试题 · 必会

decode 阶段 GPU 的算力大部分闲着，为什么？用一个具体矩阵算一下，并说出它给 decode 延迟定下的下限。

## A
**一句话：** 每生成一个 token，GPU 要把每一层的全部权重（外加这条序列的 KV cache）从 HBM 读进来，但一个 token 只做一次矩阵乘向量，每个权重只用了一次就丢。数据搬运的时间远大于计算的时间。

```mermaid
flowchart TD
  A[新 token 的向量] --> B[从 HBM 读第 1 层权重]
  B --> C[矩阵乘向量 每个权重用 1 次]
  C --> D[读第 2 层权重]
  D --> E[... 80 层]
  E --> F[读 KV 做 attention]
  F --> G[输出下一个 token]
```

**一个 4096 × 4096 的 FP16 矩阵：**
- 要读 4096² × 2 B ≈ 33.5 MB。
- 乘一个向量：2 × 4096² ≈ 33.5 MFLOPs。
- 即每读 1 个字节只做约 1 次浮点运算；A100 要每字节做约 150 次才能喂饱算力，所以 decode 时算力基本空转。

**延迟下限 = 读的字节数 ÷ 带宽：**

| 配置 | 每步读 | 下限 |
|---|---|---|
| 70B FP16 切到 2 张 A100 | 每卡 70 GB | 70 GB ÷ 2.0 TB/s ≈ 35 ms |
| 70B INT4 单张 A100 | 约 35 GB | ≈ 17.5 ms |
| 70B INT4 单张 H100 | 约 35 GB | 35 GB ÷ 3.35 TB/s ≈ 10.4 ms |

**Staff 层：**
- 这个下限是每个 batch 一步的时间，不是每条请求的。batch 里 B 条序列共享这次读权重，所以吞吐近似 B ÷ 步时间，B 越大单 token 成本越低。
- 长上下文时 KV cache 读取也要加进来：每条序列每步多读自己的整块 KV，不能被 batch 摊薄。batch 大、上下文长时，KV 的字节数反过来压过权重。
- 实测 TPOT 比下限高很多时，先查是不是 kernel launch 开销（小 batch 用 CUDA Graphs）、多卡 all-reduce、dequant 开销，而不是以为算力不够。
