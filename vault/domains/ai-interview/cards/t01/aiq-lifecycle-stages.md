---
id: aiq-lifecycle-stages
node: t01.llm-llm-lifecycle
type: qa
step: 1
tags: [面试题, aiei::1.10]
---
## Q
**LLM lifecycle · 四个阶段**｜面试题 · 必会

从零做一个 LLM，要经过哪几个阶段？每个阶段改变了什么、产出什么？

## A
**一句话：** 四步：pretraining 学语言和知识，fine-tuning 学做事，alignment 学行为分寸，deployment 把它跑起来。前三步改权重，第四步不改。evaluation 不是第五步，贯穿全程。

```mermaid
flowchart TD
  A[Pretraining] --> B[Fine-tuning]
  B --> C[Alignment]
  C --> D[Deployment]
  E[Evaluation] -.-> A
  E -.-> B
  E -.-> C
  E -.-> D
```

| 阶段 | 数据 | 产出 |
|---|---|---|
| Pretraining | 网页、书、代码，无标注，万亿级 token | base model：会续写，不听指令 |
| Fine-tuning | 指令与回答的配对（SFT，supervised fine-tuning），领域或任务数据 | 会听指令、会按格式答 |
| Alignment | 人对回答的偏好比较，或能自动判对错的奖励（如数学题答案） | 更有用、更安全、会拒绝 |
| Deployment | 无 | API 或服务：延迟、吞吐、成本 |

**每阶段怎么学：**
- Pretraining 的目标是 next-token prediction：预测下一个 token，损失越低越会续写。
- Fine-tuning 是在 base model 上继续训练，数据小得多。其中 instruction tuning 用「指令 → 回答」对，把续写器变成助手。
- Alignment 常用 RLHF（先训一个 reward model 给回答打分，再用强化学习让模型拿高分）或 DPO（直接在「好回答 / 差回答」成对数据上训练，不需要单独的 reward model）。
- Deployment 包括量化（用更少的 bit 存权重）、batching、缓存、监控。

**算一下：** 预训练算力约 6ND（6 × N × D）次浮点运算（N 参数量，D token 数；前向约 2ND，反向约 4ND）。以 Llama 3.1 405B 公开的规模（约 15.6 万亿 token，约 16K 张 H100）为例，6 × 4.05e11 × 1.56e13 ≈ 3.8e25 FLOPs。再设每张 H100 的 bf16 理论峰值约 989 TFLOPs、实际利用率约 40%：3.8e25 ÷（16000 × 989e12 × 0.4）≈ 6e6 秒，约 70 天。这是估算，忽略了 attention 的额外项、故障重启和中途换并行配置。

**Staff 层：**
- 最容易出错的是**把问题归错阶段**：格式不稳是 fine-tuning 的问题，过度顺从或乱拒绝是 alignment 的问题，知识过时是 pretraining 或检索的问题，延迟高是 deployment 的问题。归对了才知道改哪里。
- 今天的前沿模型后期训练（post-training）里，fine-tuning、偏好优化、用可校验奖励做强化学习（数学、代码）常交替进行，边界不像四步图那样清楚；四阶段是用来定位问题的模型，不是流水线的真实形状。
- 大多数应用团队只碰第四步，再加 prompt 和检索；只有这些做不到可靠性、格式、延迟或成本要求时，才进入 fine-tuning。

<details class="pt" markdown="1"><summary>追问</summary>

- **evaluation 在每个阶段看什么？** 阶段不同，指标不同：pretraining 看 held-out perplexity，fine-tuning 看任务指标加回归集，alignment 看偏好与安全，deployment 看延迟、成本与线上质量。
- **continued pretraining 算哪一步？** 在 base model 上用领域原始文本继续做 next-token prediction，目标同 pretraining，数据像 fine-tuning 一样小而专；常用于小语种和专业领域。

</details>
