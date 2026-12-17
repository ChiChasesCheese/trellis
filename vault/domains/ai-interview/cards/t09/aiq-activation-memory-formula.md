---
id: aiq-activation-memory-formula
node: t09.gpu-gpu-memory
type: qa
step: 2
tags: [讲解]
---
## Q
**Activation 显存 · 一层存多少**｜讲解 · 必会

activation 显存怎么估算？它随 batch、序列长度和 attention 实现怎么变？

## A
**一句话：** 每层每个 token 要存的中间量约是 34 个隐藏维度大小的 16 位值；朴素 attention 还要存 s×s 的分数矩阵，长序列时它主导显存。FlashAttention 不存分数矩阵，activation 变成对 s 线性。

对一层 transformer（16 位 activation，无并行）：

```
activation 字节/层 ≈ s·b·h · (34 + 5·a·s/h)
s=序列长度  b=batch  h=隐藏维度  a=attention head 数
```

34 项是线性层输入、norm、dropout mask、FFN 中间量等；5·a·s/h 项是 attention 分数、softmax 输出和 dropout mask，随 s² 增长。

假设一个 7B 级模型：h=4,096，32 层，32 个 head，s=4,096，b=1：

| 情况 | 每层 | 32 层合计 |
|---|---|---|
| 朴素 attention | 3.25 GB | 104 GB |
| FlashAttention（去掉 5as/h 项） | 0.57 GB | 18.3 GB |
| + checkpoint | 只存层输入 2·s·b·h = 33.6 MB | 1.07 GB，外加重算一层时的 0.57 GB |

- checkpoint 即 activation checkpointing：只存每层输入，backward 时再重算该层。
- 同样的卡上 batch 翻倍，activation 翻倍；序列长度翻倍，朴素 attention 翻四倍、Flash 版翻两倍。

**Staff 层：**
- 这是上限估计：实际框架会融合算子、对部分中间量不存（如 SwiGLU 的实现不同则常数不同），34 这个系数只适用于标准 GPT 结构，量级可信但不要当精确值。
- 长上下文训练里 activation 常常超过模型状态：所以状态已经分片到每卡只有十几 GB 的模型，在 128K 序列上仍会 OOM。出路是 checkpointing、sequence/context parallelism、更小的 micro-batch，而不是再切参数。
- 用 `torch.cuda.max_memory_allocated()` 在 forward 结束和 backward 结束各记一次：前者是 activation 峰值加状态，后者看重算后的峰值，比公式更准。
