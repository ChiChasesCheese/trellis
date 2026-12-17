---
id: aiq-ppo-how-it-works
node: t11.ppo
type: qa
step: 1
tags: [面试题, aiei::11.5]
---
## Q
**PPO · clipped objective**｜面试题 · 必会

PPO（Proximal Policy Optimization）在 RLHF 里具体怎么工作？clip 在限制什么？

## A
**一句话：** PPO 是 policy gradient：按 advantage 调高好 token 的概率、调低坏 token 的概率。为了避免一步更新过大把模型搞崩，它算新旧 policy 的概率比，并把这个比值限制在 1 附近的窄带里，超出就不再给梯度。

```
ρ_t(θ) = π_θ(a_t ∣ s_t) / π_θ_old(a_t ∣ s_t)

L_CLIP(θ) = E_t [ min( ρ_t · A_t ,  clip(ρ_t, 1 − ε, 1 + ε) · A_t ) ]
```

π_θ_old 是采样这批数据时的 policy，A_t 是 advantage，ε 常取 0.2，clip 把 ρ 夹进 [1−ε, 1+ε]，E_t 是对 batch 里所有 token 取平均。目标是最大化 L_CLIP。

**例子（ε = 0.2，A = +2）：** 新 policy 把这个好 token 的概率抬到旧的 1.5 倍，ρ = 1.5。未夹时得 1.5 × 2 = 3，夹后得 1.2 × 2 = 2.4，min 取 2.4。夹住的那一项对 θ 的梯度为 0，这个 token 不会被继续推高。

**四种情形：**

| A | ρ | 取到的项 | 有梯度 |
|---|---|---|---|
| > 0 | ≤ 1+ε | ρA | 是 |
| > 0 | > 1+ε | 夹后 | 否 |
| < 0 | ≥ 1−ε | ρA | 是 |
| < 0 | < 1−ε | 夹后 | 否 |

A < 0 且 ρ 已经大于 1+ε 时（坏 token 的概率反而升了），min 取未夹的 ρA，梯度仍在，把错误拉回来。所以 clip 是悲观下界：只拦「已经改得够多」的方向。

**需要 critic：** advantage 来自 critic（value 模型 V）：A_t = 实际回报 − V(s_t)，常用 GAE（generalized advantage estimation，把不同步数的回报按衰减权重平均，用偏差换方差）平滑。LLM 里 critic 通常和 policy 一样大，加上 reference 和 reward model，一共四个模型。

**Staff 层：**
- 每批数据采一次，在同一批上跑几个 epoch 的 minibatch 更新。clip 的作用正是让这样重复用旧数据不至于跑偏；几个 epoch 后新旧 policy 差距就会触到 clip。
- PPO 的 clip 不是严格的信任域，只是启发式：一个 token 的 ratio 被夹住，不保证整段序列的 KL 小，所以仍要显式 KL 惩罚。
- 调参最敏感的是 critic：critic 没热身好时，advantage 噪声大，训练抖。常见做法是先单独训几步 critic，或让 critic 从 reward model 初始化。
- 这个方案的痛点（四个模型、critic 难训）直接催生了 DPO（不要 RL）和 GRPO（不要 critic）。
