---
id: aiq-qlora
node: t10.qlora
type: qa
step: 1
tags: [面试题, aiei::10.15]
---
## Q
**QLoRA · 是什么、什么时候用**｜面试题 · 必会

QLoRA 是什么？它比 LoRA 多做了什么，什么时候该用？

## A
**一句话：** QLoRA 把冻结的底座量化成 4 bit（NF4）存放，LoRA adapter 仍用 16 位训练，前向时把权重临时还原成 BF16 来算。显存主要花在底座上，所以底座缩到约 1/4，单卡就能微调大模型；训练出来的仍是一个小 adapter。

```mermaid
flowchart TD
  A[NF4 底座权重] --> B[逐层还原成 BF16]
  B --> C[前向 加 LoRA 增量]
  C --> D[反向 只更新 adapter]
  D --> E[paged optimizer]
```

**三个组成：**
- **NF4**（4-bit NormalFloat）：4 bit 只有 16 个取值。预训练权重近似正态分布，NF4 把这 16 个值放在正态分布的分位点上，比均匀分的 INT4 误差小。按每 64 个权重一块，各存一个缩放常数。
- **Double quantization**：那些缩放常数本身再量化一次。每块 64 个权重配一个 FP32 常数，等于每个参数多 32 ÷ 64 = 0.5 bit；二次量化后降到约 0.127 bit，每参数省约 0.37 bit。
- **Paged optimizers**：优化器状态放在 CPU 内存可换页的区域，GPU 显存临时不够时换出，避免长序列 batch 的显存尖峰导致 OOM。

**结论的范围：** 原论文报告，QLoRA 能在单张 48 GB GPU 上微调 65B 模型，在它测试的 benchmark 上不输 16 位 full fine-tuning。这是论文评测范围内的结果，不是对所有任务的保证。

**什么时候用：** 底座放不进显存时（显存是瓶颈）。底座在 BF16 下本来就放得下时，用普通 LoRA：少一层量化误差，也更快。

**Staff 层：**
- 每层前向和反向都要把 4 bit 权重还原一次，QLoRA 比 BF16 的 LoRA 慢。用它是用时间换显存。
- 量化只作用在冻结的底座；adapter 是在量化后的权重上训练的，学到的增量以量化后的底座为基准。
- 部署：adapter 是对"量化后底座"训练出来的。合并到 BF16 底座后行为和训练时有细微差别，要重新评测；量化推理则要看服务栈对 NF4 的支持。
