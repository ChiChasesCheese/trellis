---
id: aiq-grpo-variants
node: t12.grpo-advantage-group
type: qa
step: 3
tags: [讲解]
---
## Q
**GRPO 之后的改进 · DAPO、Dr. GRPO**｜讲解 · 加分

原版 GRPO 有哪些已知问题？后来的 DAPO、Dr. GRPO 改了什么？

## A
**一句话：** 原版 GRPO 有四类问题：长度归一化造成长度偏置、std 归一化造成难度偏置、对称 clip 限制探索、退化 group 白占算力。后续工作针对每一类各改一处。

| 问题 | 原版做法 | 改法 |
|---|---|---|
| 长度偏置 | 每条回答按自己的长度平均 | Dr. GRPO 去掉；DAPO 改成按整个 batch 的 token 数平均 |
| 难度偏置 | 除以组内 std | Dr. GRPO 去掉 |
| 探索受限 | 上下 clip 对称 | DAPO 的 clip-higher：上界 ε 取大于下界 |
| 白算 | 全对全错的 group 仍占 batch | DAPO 的 dynamic sampling：丢掉后继续采 |

**为什么对称 clip 限制探索：** ε=0.2 时，概率 0.01 的探索性 token 一步最多升到 0.012，而概率 0.9 的 token 能升到 1.08（实际被概率上限 1 截住）。上界卡得越紧，低概率的新思路越难被强化，熵塌缩得越快；放宽上界就是给它们更多空间。

**其他：** DAPO 还对超长回答单独做长度惩罚（overlong reward shaping），并去掉 KL 项；Qwen 的 GSPO 把 importance ratio 从 token 级改成序列级，用来稳定 MoE 模型的 RL。

**Staff 层：**
- 复现论文数字前先看它用的是哪个变体：基线、clip 设置、KL 去没去、是否做 dynamic sampling，这些都会改曲线。「GRPO 效果」在不同论文里不是同一个东西。
- 监控三个指标：全对/全错 group 的比例（有效信号占比）、平均回答长度、policy 熵。长度和熵异常往往比 reward 曲线更早暴露问题。
