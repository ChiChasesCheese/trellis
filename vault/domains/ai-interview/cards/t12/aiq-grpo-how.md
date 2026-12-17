---
id: aiq-grpo-how
node: t12.grpo
type: qa
step: 1
tags: [面试题, aiei::12.6]
---
## Q
**GRPO · 机制与相对 PPO 的取舍**｜面试题 · 必会

GRPO（Group Relative Policy Optimization）怎么工作？为什么训练 reasoning model 常用它而不是 PPO？

## A
**一句话：** PPO 是带 clipping 的 policy gradient，需要一个和 policy 一样大的 critic（value model，估计每个状态的期望回报）来当 baseline。GRPO 去掉 critic：同一个 prompt 采样 G 个回答，用组内奖励的均值当 baseline、标准差做缩放，得到每个回答的 advantage。省掉的 critic 是一整份模型的显存和训练状态。

```mermaid
flowchart TD
  A[prompt q] --> B[采样 G 个回答]
  B --> C[verifier 打分 r_i]
  C --> D[组内标准化得 A_i]
  D --> E[clip 目标更新 policy]
  F[reference model] --> E
```

**公式：** G 个回答的奖励为 r₁…r_G。

```
A_i = (r_i − mean(r))
      / (std(r) + ε)

ρ_i,t = π_θ(o_i,t | …)
      / π_old(o_i,t | …)

J(θ) = E_q [ 1/G Σ_i 1/|o_i| Σ_t
  ( min( ρ·A_i,
      clip(ρ,1−ε_c,1+ε_c)·A_i )
    − β·KL(π_θ ‖ π_ref) ) ]
```

- 记号：o_i,t 是第 i 个回答的第 t 个 token，… 代表条件 q 和该 token 之前的内容。ρ 是新旧 policy 对同一个 token 的概率比。clip 把它限制在 [1−ε_c, 1+ε_c]（ε_c 常取 0.1 到 0.28，各实现不同）：A>0 时不鼓励把概率抬过 1+ε_c 倍，A<0 时不鼓励压到 1−ε_c 倍以下，这样每次更新都不会走太远。
- π_old 是上一步的 policy（局部约束）；π_ref 是 RL 之前冻结的模型（全局约束），β 控制 KL 惩罚强度。GRPO 原文用的是逐 token 的无偏估计 π_ref/π_θ − log(π_ref/π_θ) − 1。

**Staff 层：**
- **显存账：** 按混合精度 Adam 每参数约 16 字节（权重、梯度、fp32 主权重和两个动量）算，7B 的 critic 光训练状态就是 7×10⁹ × 16 B = 112 GB；GRPO 全省掉。代价是每个 prompt 要多生成 G 个回答（DeepSeekMath 用 G=64，R1 论文用 16），生成往往是 RL 的主要耗时，所以是拿算力换显存和稳定性。
- **稳定性：** 在长 CoT 里训练准确的 critic 本身就难，critic 偏了，advantage 就带偏。R1 论文补充实验（小模型、MATH）里，PPO 用常见默认的 GAE λ=0.95 明显不如 GRPO，对 λ 很敏感；GRPO 的优势是少调参、不用训 critic。
- **适用边界：** 奖励只在序列末尾（RLVR）时 GRPO 很合适；奖励稠密、任务多轮、需要逐步归因时，value model 仍有价值。

<details class="pt" markdown="1"><summary>追问</summary>

- **G 取多大？** 太小则均值和标准差估计噪声大、整组全对或全错的概率高；太大则生成成本线性增长。常见取值在 8 到 64 之间。

</details>
