---
id: aiq-exact-vs-approximate
node: t14.exact-approximate-attention
type: qa
step: 1
tags: [面试题, aiei::14.11]
---
## Q
**Exact vs approximate attention**｜面试题 · 必会

长上下文的 attention 优化里，「exact」和「approximate」两类有什么本质区别？实际项目里先上哪一类，为什么？

## A
**一句话：** exact 方法算的还是完整的 softmax attention，只改了硬件上的算法（访存和分块），结果和标准实现一致；approximate 方法改了 attention 本身，丢掉或压缩一部分 token 对，换来速度，也换来精度损失。

```mermaid
flowchart TD
  A[长上下文 attention] --> B[Exact]
  A --> C[Approximate]
  B --> D[FlashAttention]
  C --> E[Sparse 部分token对]
  C --> F[Low-rank 压缩序列]
  C --> G[Linearized]
```

| 维度 | Exact | Approximate |
|---|---|---|
| 结果 | 与标准相同 | 有误差 |
| 计算量 | 仍是 n² | 可到 n 或 n·k |
| 改模型 | 不用 | 要重训 |
| 失败 | 无 | 漏边、糊细节 |

**Staff 层：**
- Sparse 在被保留的 token 对上算的仍是精确 softmax，但模型从此看不到被丢掉的对。它不是「算得不准」，而是「看不见」；这是近似方法特有的失败，不能靠多加算力补救。
- 近似方法一旦用上，模型必须针对这个 pattern 训练，不能把已有的稠密模型直接切换过去。exact 方法没有这个问题，所以永远是第一步：FlashAttention 零质量风险，先上。
- 稠密 attention 在 128K 以内加上 GQA 与 FlashAttention 通常够用；真正走近似的是极长序列和流式场景，而且主流是「局部滑窗层加少量全局层」这类混合，而不是纯线性 attention。原因是近似的 FLOPs 少，但不一定跑得更快：kernel 不如 FlashAttention 对硬件友好。
- 判断是否需要近似：先用 exact 跑出基线，量出 attention 在 prefill 里的占比（70B 级模型要到几万 token，attention 的 FLOPs 才压过其余层）；占比小，近似不会换来多少。
