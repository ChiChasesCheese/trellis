---
id: aiq-70b-single-a100
node: t13.quantization-ptq-qat
type: qa
step: 2
tags: [面试题, aiei::13.9]
---
## Q
**70B 上单卡**｜面试题 · 必会

怎么把 70B 模型部署到一张 80 GB 的 A100 上？

## A
**一句话：** FP16 权重要 140 GB，单卡放不下。用 GPTQ（逐层补偿量化误差）或 AWQ 做 **INT4 weight-only（W4A16）**，权重降到约 35 GB，剩下约 40 GB 给 KV cache 和运行时。

| 方案 | 权重 | 剩给 KV | 能不能用 |
|---|---|---|---|
| FP16 | 140 GB | — | 放不下 |
| W8A8（权重和激活都 INT8） | 70 GB | 约 5 GB | 放得下，但 KV 只够约 3 条 4K 序列 |
| **W4A16（INT4）** | 约 35 GB | 约 40 GB | 约 30 条 4K 序列 |
| FP8 | — | — | A100 没有 FP8 tensor core，H100 才有 |

**GPTQ 和 AWQ：** 两种常用的 INT4 weight-only 量化方法，都只需要一两百条校准样本，几分钟到几小时跑完。精度相近，选推理框架支持得更好的那个。

**Staff 层：**
- W4A16 的意思是权重存 INT4、计算时还原成 FP16。小 batch 时 decode 受带宽限制，读的字节少了 4 倍，延迟最好；batch 很大时还原的开销开始显现。
- 量化以后要在自己的评测集上比对，不能只看公开 benchmark：长链推理、代码、多语言最容易掉点。
- 上线时让新旧版本跑同一批真实请求做 A/B，同时盯质量和延迟。
