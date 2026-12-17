---
id: aiq-ring-attention
node: t14.ring-attention-sequence-parallelism
type: qa
step: 1
tags: [面试题, aiei::14.24]
---
## Q
**Ring attention · 什么时候需要**｜面试题 · 必会

Ring attention 是怎么工作的？什么时候你需要它？通信能不能被藏起来，怎么算？

## A
**一句话：** 把长序列切成 N 段，放到 N 张卡上排成环。每张卡常驻自己那段的 Q；K、V 块沿环依次传给下一张卡，每一步用收到的块做一次局部 attention，用 online softmax（FlashAttention 同款）累积；N 步之后每段 Q 都看过了所有 K、V。显存和计算被均摊到 N 张卡。

```mermaid
flowchart TD
  A[卡 0 持有 本段 QKV] --> B[算本段 Q 对 K]
  B --> C[把 K0 V0 传给卡 1]
  C --> D[收到 K3 V3 再算]
  D --> E[N 步后看完全部]
  E --> F[传输与计算重叠]
```

**什么时候需要：** 一条序列的 KV cache 加 attention 激活超过单卡。例：70B 级 GQA 模型（每 token 约 0.33 MB），1M token 的 KV 就约 328 GB，单条序列就要至少 5 张 80 GB 卡才放得下 KV；放在 8 张卡的环上，每张只存约 41 GB。

**通信能藏起来吗：** 一步里，每张卡对 c 个 query、c 个 key 做 attention，FLOPs 约 4c²d；同时要把一块 K、V（c × d_kv × 2 个数，FP16 是 4c·d_kv 字节）发给邻居。要让传输不比计算慢：
```
c ≥ F / B   （MHA，d_kv = d；F 是算力 FLOP/s，B 是链路带宽 B/s）
```
H100 的 BF16 约 990 TFLOPs，NVLink 单向约 450 GB/s，F/B ≈ 2,200，也就是每卡每段至少约 2K token（理想峰值算力；attention kernel 实际只跑到峰值的一半上下，门槛会相应更低），每段远超它时通信基本被藏住。GQA 的 d_kv 更小（8 倍），门槛更低。跨机用 InfiniBand 时 B 小一个数量级，门槛抬到约 2 万 token，能不能藏住就要看每段多长。

**Staff 层：**
- causal mask 下，靠前的卡有大量块被 mask 掉，计算量不均。解法：striped 或 zigzag 切法，每张卡拿序列开头和结尾各一段，让每卡的有效计算相等。
- 环的步数是 N，通信量随卡数线性增长；而每卡存储随 N 线性下降。要在「卡数」和「每卡段长要超过 F/B」之间取舍，N 太大时段太短，通信就藏不住。
- 它只解决单条序列放不下或 prefill 太慢的问题；如果是大量短请求，用 DP 和 TP 就够了。
