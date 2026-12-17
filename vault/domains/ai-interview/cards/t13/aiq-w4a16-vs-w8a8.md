---
id: aiq-w4a16-vs-w8a8
node: t13.gptq-awq-activation-quantization
type: qa
step: 4
tags: [面试题, aiei::13.13]
---
## Q
**W4A16 vs W8A8 · 怎么选**｜面试题 · 必会

W4A16（4 位权重、16 位激活）和 W8A8（8 位权重和激活）都是常见方案，什么情况选哪个？用 roofline 说明临界点。

## A
**一句话：** 显存紧、小 batch 的 decode 选 W4A16，权重字节最少；batch 大或 prefill 为主、想让算力也提速时选 W8A8，因为它能用 INT8 tensor core。

**用 roofline 算临界 batch（A100，decode 时矩阵乘的算术强度）：**

| 方案 | 算术强度（FLOPs/byte） | 峰值算力 | 转入算力受限的 B |
|---|---|---|---|
| FP16 | B | 312 T | 156 |
| W4A16 | 4B | 312 T（还原成 FP16 算） | 约 39 |
| W8A8 | 2B | 624 T | 156 |

B 是同时解码的序列数；A100 带宽 2.0 TB/s，拐点 = 峰值算力 ÷ 带宽。每个权重 W4A16 读 0.5 字节、W8A8 读 1 字节，做 2B 次运算。

每个权重的耗时：W4A16 = max(0.5 ÷ 2.0T, 2B ÷ 312T)，W8A8 = max(1 ÷ 2.0T, 2B ÷ 624T)。令二者相等解得：

- B < 约 78：W4A16 更快（读得少；B 超过 39 以后它已经算力受限，但仍比 W8A8 的读取时间短）。
- B > 约 78：W8A8 更快，INT8 峰值算力翻倍。
- prefill 的 B 等于几千个 token，远在右侧：W8A8 才能让 prefill 提速，W4A16 要先还原成 FP16，不会更快。

**决策表：**

| 场景 | 选 |
|---|---|
| 交互聊天，单卡，显存紧 | W4A16 |
| 高并发批处理，GPU 吃满 | W8A8 |
| 长 prompt、TTFT 敏感 | W8A8 |
| H100 | FP8 W8A8 |

**Staff 层：**
- 实际组合：W4A16 加 INT8 或 FP8 的 KV cache，一次压住权重和 cache 两块显存。
- 78 来自理想 roofline：只数权重的读取和矩阵乘，假设 W4A16 用 FP16 满峰值算力。真实 kernel 还要把 INT4 还原成 FP16（dequant，占 CUDA core 的额外算力和寄存器），这让 W4A16 更早变慢，实际交叉点比 78 小；KV 读取和激活的读写也没算进去。要在自己的 batch 分布上实测 TPOT 和吞吐。
- 质量上 W8A8 通常比 W4A16 更接近 FP16，当风险厌恶（金融、医疗）时 W8A8 是更稳的第一步。
