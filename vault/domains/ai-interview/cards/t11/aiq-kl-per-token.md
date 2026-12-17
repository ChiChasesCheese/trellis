---
id: aiq-kl-per-token
node: t11.kl-penalty
type: qa
step: 2
tags: [讲解]
---
## Q
**KL penalty · 训练时怎么真正算进去**｜讲解 · 追问

KL 的定义是对整个分布求期望，训练时没法枚举所有回答。实现里 KL 惩罚具体怎么算、加在哪？

## A
**一句话：** 用 policy 自己采样的回答做单样本估计：每个 token 的 log π_θ − log π_ref 就是这一步的 KL 估计，乘以 −β 加进这一步的 reward。整段回答的 reward model 分数只加在最后一个 token 上。

```
第 t 个 token：   r_t = − β · ( log π_θ(a_t ∣ s_t) − log π_ref(a_t ∣ s_t) )
最后一个 token：  r_T = − β · ( log π_θ(a_T ∣ s_T) − log π_ref(a_T ∣ s_T) ) + r_φ(x, y)
```

**数字例子：** β = 0.1，某个 token 在 policy 下 log 概率为 −1.2，在 reference 下为 −1.9：这一步的惩罚是 −0.1 × (−1.2 − (−1.9)) = −0.07。policy 比 reference 更偏爱这个 token，被扣分；反过来则得到一点加分。

**为什么可以这样做：** 回答是从 π_θ 采样的，log π_θ(y) − log π_ref(y) 的均值正好是 KL，所以一个样本的值就是无偏估计。按 token 拆开后，每个 action 都能得到自己的信号，不用等整段结束。

**Staff 层：**
- **单样本估计可能为负**，而真正的 KL 不会。有的实现换用方差更小、恒为非负的估计（如 k3：ratio − 1 − log ratio，其中 ratio = π_ref / π_θ），代价是梯度含义要看它是放进 reward 还是放进 loss。
- **放进 reward 还是放进 loss：** PPO 的 RLHF 通常放进 reward，经过 critic 和 GAE 分配到前面的 token；GRPO 一类做法常直接把 KL 项加在 loss 上，不经过 advantage。
- 序列越长，KL 总和越大；β 固定时长回答被惩罚更重，这和 reward model 偏爱长回答的倾向对冲。
