---
id: aiq-mfu
node: t09.mfu-checkpoint-resume-training-monitoring
type: qa
step: 2
tags: [面试题, aiei::9.15]
---
## Q
**MFU · 模型 FLOP 利用率的计算**｜面试题 · 必会

什么是 MFU（Model FLOPs Utilization）？怎么算？为什么看它而不是 tokens/s？

## A
**一句话：** MFU = 模型做有效计算的 FLOPs/s ÷ 硬件理论峰值 FLOPs/s。它把「跑得多快」换成「用了硬件多少」，所以能跨模型、跨集群比较；tokens/s 只能在同一模型同一硬件上比。

```
每 token 训练 FLOPs ≈ 6N        # N=参数量：forward 2N，backward 4N
MFU = 6N × tokens/s ÷ (GPU 数 × 单卡峰值 FLOPs/s)
```

**算例（假设）：** 7B 稠密模型，H100 SXM，BF16 稠密峰值 989 TFLOPS（带结构化稀疏的 1,979 不能用），每卡 8,000 token/s：
- 单卡有效算力 = 6 × 7e9 × 8,000 = 336 TFLOPS。
- MFU = 336 / 989 ≈ 34%。

**公式忽略了什么：** 6N 不含 attention 的 s² 部分；PaLM 的口径再加 12·L·h·s（层数×隐藏维度×序列长度）。这个模型 L=32、h=4,096、s=4,096：12·L·h·s = 6.4e9，相当于每 token 再加 6N 的 15%，MFU 约 39%。口径不同，数字差几个点，对比时必须同口径。

- **HFU：** 把激活重算也算进去的利用率，所以 HFU ≥ MFU（全量 checkpoint 时 HFU = MFU × 4/3）。
- **参考值：** PaLM 在 TPU v4 上 46.2%；Llama 3 405B 在 H100 上约 38–43%。单机小模型 50% 以上可能，万卡级 40% 上下就算好。

**Staff 层：**
- MFU 偏低先分三类：算得慢（kernel 没融合、matmul 形状差）、等通信（多卡间的张量/梯度通信没和计算重叠）、等数据或同步（某张慢卡拖住全体、checkpoint 写盘）。看 profiler 时间线，对应「GPU 空闲」的间隙。
- MoE 要用**激活参数**算 6N，否则 MFU 虚高好几倍；峰值也要按实际用的精度（FP8 矩阵乘的峰值是 BF16 的两倍，不能拿 BF16 峰值算 FP8 训练）。
- MFU 是硬件价值的指标，不是模型质量的指标；同样的 MFU，数据质量差一倍，钱照样白花。
