---
id: aiq-rlhf-pipeline
node: t11.alignment-rlhf-pipeline
type: qa
step: 3
tags: [面试题, aiei::11.2]
---
## Q
**RLHF · 三阶段 pipeline**｜面试题 · 必会

RLHF（Reinforcement Learning from Human Feedback）怎么做？每个阶段的输入、输出和目标是什么？

## A
**一句话：** 先用示范数据 SFT 得到一个会听指令的模型；再用人的成对偏好训练一个会打分的 reward model；最后让模型自己生成回答，用 reward model 的分数做 RL，同时用 KL 惩罚把它拴在 SFT 模型附近。

```mermaid
flowchart TD
  A[示范数据] --> B[1 SFT 模型]
  B --> C[生成多个回答]
  C --> D[人选出更好的]
  D --> E[2 reward model]
  B --> F[3 PPO 优化 policy]
  E --> F
  F --> G[对齐后的模型]
```

| 阶段 | 数据 | 产出 |
|---|---|---|
| 1 SFT | prompt 加人写的回答 | 能听指令的 policy，之后也是 reference |
| 2 RM | 同一 prompt 的两个回答，人选更好的 | 给回答打标量分的模型 |
| 3 RL | 只要 prompt，回答由 policy 自己生成 | 分数更高、离 SFT 不太远的 policy |

reward model 通常从 SFT 模型初始化，把语言模型头换成输出一个标量的头。

**为什么拆成两步而不是让人直接给分：** 人给绝对分很不稳（不同人尺度不同），选「A 和 B 哪个更好」稳定得多；reward model 再把这些比较泛化到海量新回答上，RL 才有足够多的分数可用。

**Staff 层：**
- 成本在第 3 阶段：每一步都要生成、打分、更新，需要同时放下 policy、reference、reward model、critic 四个模型。
- reward model 只在人标过的分布附近可靠。policy 一旦走出这个分布，分数就不可信，这是 KL 惩罚存在的原因，也是 reward hacking（policy 钻分数空子，拿高分却不真好）的来源。
- reward model 的质量是上限：RL 能把 reward model 的缺点放大，不会修正它。所以要单独评测 RM（在留出的偏好对上的准确率），再看最终模型。

<details class="pt" markdown="1"><summary>追问</summary>

- **能跳过 SFT 直接对基础模型做 RL 吗？** 可以但很差：基础模型一开始很少给出格式合理的回答，reward 几乎全是低分，信号太稀疏；SFT 提供一个够好的起点和 reference。
- **每个阶段数据怎么来？** 示范靠人写，偏好靠人比较，RL 阶段不需要新标注，只用 prompt。

</details>
