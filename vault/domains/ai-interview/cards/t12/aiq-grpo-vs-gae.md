---
id: aiq-grpo-vs-gae
node: t12.grpo-advantage-group
type: qa
step: 1
tags: [面试题, aiei::12.7]
---
## Q
**GRPO advantage vs PPO 的 GAE**｜面试题 · 必会

GRPO 的 advantage 和 PPO 的 advantage 估计有什么不同？实践上意味着什么？

## A
**一句话：** advantage 衡量「这个动作比平均水平好多少」。PPO 用 critic 加 GAE（Generalized Advantage Estimation）给每个 token 一个不同的 advantage；GRPO 没有 critic，同一个回答里所有 token 共享同一个 advantage（来自整条回答的奖励相对组内均值）。前者信号细但依赖 critic 准不准，后者信号粗但直接来自观测到的奖励。

```
PPO（GAE）   δ_t = r_t + γ·V(s_t+1) − V(s_t)
             A_t = Σ_l (γλ)^l · δ_t+l          每个 token 一个值

GRPO         A_i = (r_i − mean(r)) / (std(r) + ε)   整条回答一个值
```

在 RLVR 里奖励只在最后一个 token 才有，所以 PPO 里是 critic 的 V(s) 在把「最后对不对」分摊回前面每个 token。

| | PPO + GAE | GRPO |
|---|---|---|
| Baseline | 学出来的 V(s) | 同组均值 |
| 粒度 | token 级 | 回答级 |
| 额外模型 | critic，和 policy 同量级 | 无 |
| 额外成本 | critic 训练与显存 | 每题采样 G 个 |

**实践含义：**
- **信用分配：** 一条正确的长回答里，无用的绕路和关键步骤拿到同样的正 advantage。靠大量样本平均，才能慢慢学出哪些模式真正有用。
- **鲁棒性：** critic 的偏差直接变成 advantage 的偏差；GRPO 没有这一层。
- **成本转移：** 省 critic 的显存，换成每题 G 次生成。

**Staff 层：**
- 同组均值作 baseline 不依赖状态，所以不需要 critic，但方差由 G 决定：G 小时 baseline 噪声大。另一种近亲 RLOO 用「除自己以外的均值」当 baseline，在 G 小的时候更无偏。
- 除以 std 把每个 prompt 的奖励尺度统一，却也让奖励方差很小的 prompt（几乎全对或全错）获得过大权重；这是后来一些变体直接去掉 std 的原因。
- 奖励稠密、多轮 agent、需要对中间动作归因时，回答级 advantage 就不够用，value-based 方法重新有价值。
