---
id: aiq-flashattention
node: t14.flashattention
type: qa
step: 1
tags: [面试题, aiei::14.12]
---
## Q
**FlashAttention · 精确，不是近似**｜面试题 · 必会

FlashAttention 是怎么工作的，为什么重要？它是近似算法吗？它对 prefill 和 decode 的帮助一样大吗？

## A
**一句话：** 它不改变 attention 的数学结果，只改变访存方式：把 Q、K、V 切成小块放进 GPU 片上 SRAM，一块一块算完再合并，不再把 n × n 的分数矩阵写进 HBM 又读回来。结果和标准实现完全一致（只差浮点舍入）。

```mermaid
flowchart TD
  A[标准 attention] --> B[写 n×n 分数矩阵到 HBM]
  B --> C[读回来做 softmax]
  C --> D[再读回来乘 V]
  E[FlashAttention] --> F[分块进 SRAM]
  F --> G[在线 softmax 累积]
  G --> H[只写最终输出]
```

- 标准做法：4,096 个 token 时分数矩阵有 4,096² ≈ 1,680 万项，每个 head、每层都要写进 HBM 再读回来，FP16 下每个 head 约 33.5 MB。
- 难点是 softmax 需要整行的最大值和总和。FlashAttention 用 online softmax：每处理一块就更新当前的行最大值和总和，并按新旧最大值缩放已累积的输出，所以一行不需要一次看全。
- HBM 读写量从 O(n²) 降到约 O(n²d²/M)（M 是 SRAM 大小），额外显存从 O(n²) 降到 O(n)。

**Staff 层：**
- 它主要帮 prefill 和训练（n 大、分数矩阵大）。decode 每步只有 1 个 query，分数矩阵只有一行，瓶颈是读 KV，这时用 flash-decoding：把长序列的 KV 按长度切成几段并行算，再合并，让小 batch 也能用满 GPU。
- 因为是精确的，可以无痛打开，和 GQA、paging 互不冲突；不要把它和 sparse attention、线性 attention 之类的近似方法混为一谈。
- 它让 attention 的显存随 n 线性增长，长序列 prefill 不会因为分数矩阵先爆显存。但 FLOPs 仍是 O(n²)：128K 的 prefill 依然很贵，它只是把「显存先爆」和「带宽空转」这两个问题去掉了。
- 反向传播也不存分数矩阵，而是只存每行的 softmax 统计量，反向时按块重算。用多算一点换少读写，因为瓶颈是带宽不是算力。
- 版本：FlashAttention-2 重新划分了线程块和 warp 之间的工作，GPU 利用率更高；FlashAttention-3 针对 Hopper（H100），用异步和 FP8。实际用的是框架（如 PyTorch 的 scaled_dot_product_attention）按序列长度、mask、精度、GPU 型号自动选的 kernel，所以线上要确认走到的是 fused kernel，而不是回退到慢的朴素实现。

<details class="pt" markdown="1"><summary>追问</summary>

- **有了 FlashAttention，上下文能无限长吗？** 不能。计算仍是 n²，KV cache 仍随 n 线性增长；它只让「attention 这一步」不再是显存瓶颈。更长要靠 sparse、GQA、sequence parallelism 等。

</details>
