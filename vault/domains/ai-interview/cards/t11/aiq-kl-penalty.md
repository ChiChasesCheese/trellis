---
id: aiq-kl-penalty
node: t11.kl-penalty
type: qa
step: 1
tags: [面试题, aiei::11.4]
---
## Q
**KL penalty · 为什么 RLHF 一定要有它**｜面试题 · 必会

RLHF 的目标函数里为什么要加 KL 惩罚？去掉会怎样？β 怎么选？

## A
**一句话：** reward model 只在人标过的分布附近可靠。KL 惩罚衡量 policy 和 reference（SFT 模型）的差距，把 policy 拴在 reward model 还可信的区域里；去掉它，policy 会找到分数很高却很糟糕的输出。

```
max_θ  E_{x~D, y~π_θ(·∣x)} [ r_φ(x, y) ]  −  β · KL( π_θ(·∣x) ‖ π_ref(·∣x) )

KL( π_θ ‖ π_ref ) = E_{y~π_θ(·∣x)} [ log π_θ(y∣x) − log π_ref(y∣x) ]
```

x 是 prompt，D 是 prompt 分布，π_θ 是正在训练的 policy，π_ref 是冻结的 SFT 模型，β 控制惩罚力度。KL 是 0 当且仅当两个分布相同，偏离越大越大。

**三个作用：**
- **防 reward hacking：** 去掉后 policy 会往 RM 的漏洞走（重复、超长、固定套话）。
- **保能力：** 无约束的 RL 会为窄目标牺牲通用能力和语言流畅度。
- **稳训练：** 把每步搜索限制在 reference 附近，减少崩塌到少数高分输出（mode collapse）。

**β 的取舍：**

| β | 效果 |
|---|---|
| 大 | 保守，几乎不离开 SFT，提升小 |
| 小 | reward 涨得快，更容易 hack、退化 |

**Staff 层：**
- **β 没有通用范围：** 它和 reward 的尺度绑在一起。reward 的尺度变了，合适的 β 就跟着变，所以要在自己的 RM 上扫，同时看 reward 和 KL 两条曲线再定。
- **监控的是 KL 本身：** 训练时同时画 reward 和 KL 曲线。reward 涨而 KL 暴涨，是 hacking 的早期信号；不少实现还用自适应控制器让 KL 靠近一个目标值。
- **KL 是单向的：** KL(π_θ ‖ π_ref) 在 π_θ 为 0 的地方不惩罚，所以它允许 policy 收窄（丢掉一些 reference 会生成的回答），这也是 RLHF 后输出多样性下降的原因之一。
- DPO 没有显式 KL 项，但 β 与 reference 的对数比起同样的拴住作用。
