---
id: aiq-distillation-vs-compression
node: t09.knowledge-distillation
type: qa
step: 1
tags: [面试题, aiei::9.30]
---
## Q
**Knowledge distillation · 与量化、剪枝的区别**｜面试题 · 必会

什么是 knowledge distillation？它和量化、剪枝有什么区别？什么时候选它？

## A
**一句话：** 蒸馏是训练一个新的小模型（student）去模仿大模型（teacher）；量化是降精度，剪枝是删权重，这两者改的都是原模型。只有蒸馏能换架构和大小。

| | 改什么 | 成本 | 灵活性 |
|---|---|---|---|
| 量化 | 数值精度，架构不变 | 分钟到小时（PTQ） | 只能压到一定位宽 |
| 剪枝 | 删权重、head、层 | 低到中，常需微调 | 受原结构限制 |
| 蒸馏 | 训练一个新模型 | 一次完整训练 | 任意大小与结构 |

**什么时候选蒸馏：** 要的尺寸差距很大（70B → 3B）；要为特定硬件设计结构；teacher 是闭源 API，只能拿到输出。

**算例：**
- 70B 做 INT4 量化 ≈ 35 GB，仍是 70B 的算力，装不进手机。
- 蒸馏出 3B：BF16 6 GB，INT4 约 1.5 GB，可以在手机上跑。
- 最佳实践是叠加：先蒸馏出小模型，再量化部署。

**蒸馏的训练成本：** 假设 student 3B、1T token。student 训练 6×3e9×1e12 = 1.8e22 FLOPs；若每个 token 在线跑一遍 70B teacher 的 forward，是 2×70e9×1e12 = 1.4e23，约为前者的 7.8 倍。所以大规模蒸馏要么**离线预先生成** teacher 的输出（hard），要么只存 teacher 的 top-k 概率，而不是每步在线算。

**Staff 层：**
- 蒸馏的数据质量和覆盖度比算法细节更重要：student 学不到 teacher 的输出没覆盖到的行为，所以 prompt 分布要和目标任务匹配，且要过滤 teacher 的错误答案。
- 评估要看 student 在目标任务上相对 teacher 保留了多少（例如 90% 的分数），以及相对同尺寸、直接训的 baseline 赢多少；不赢 baseline 就不值得做。
- 许可也是技术约束：多数闭源 API 的条款限制用输出训练竞品模型，用 API 做 teacher 之前先看条款。
