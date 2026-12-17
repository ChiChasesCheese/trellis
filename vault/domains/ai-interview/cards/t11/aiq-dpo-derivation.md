---
id: aiq-dpo-derivation
node: t11.dpo
type: qa
step: 1
tags: [面试题, aiei::11.6]
---
## Q
**DPO · 为什么不要 reward model 也行**｜面试题 · 必会

四个模型的开销太重了。DPO（Direct Preference Optimization）怎么绕过 reward model 和 RL 循环？损失函数怎么来的？

## A
**一句话：** RLHF 的目标有一个解析解：最优 policy 和 reward 之间有一个固定的关系式。把这个关系反过来，用 policy 自己的概率比表示 reward，再代入 Bradley-Terry loss，就得到一个只含 policy 和 reference 的分类式 loss。

```mermaid
flowchart TD
  A[带 KL 的 RLHF 目标] --> B[写出最优 policy 闭式解]
  B --> C[反解 reward]
  C --> D[代入 Bradley-Terry]
  D --> E[Z 在分差里抵消]
  E --> F[只剩 policy 和 ref]
```

**推导的三步：**

```
最优解：   π*(y∣x) = π_ref(y∣x) · exp( r(x,y) / β ) / Z(x)
反解：     r(x,y) = β · log( π*(y∣x) / π_ref(y∣x) ) + β · log Z(x)
代入 BT：  r(x,y_w) − r(x,y_l) = β·log(π*(y_w∣x)/π_ref(y_w∣x)) − β·log(π*(y_l∣x)/π_ref(y_l∣x))
```

Z(x) 是只依赖 prompt 的归一化常数，在两个回答的分差里抵消，这一步让它不用被算出来。把 π* 换成正在训练的 π_θ：

```
L_DPO(θ) = − E_(x, y_w, y_l) [ log σ( β · log π_θ(y_w∣x)/π_ref(y_w∣x)  −  β · log π_θ(y_l∣x)/π_ref(y_l∣x) ) ]
```

β 就是 RLHF 目标里的 KL 系数，括号里的 β·log(π_θ/π_ref) 叫隐式 reward。

**数字例子（β = 0.1）：** 训练一步后，被选中回答的 log 概率比 reference 高 2，被拒回答低 1：分差 = 0.1 × (2 − (−1)) = 0.3，σ(0.3) = 0.574，loss = 0.554。若被选中的反而降了 1、被拒的升了 3：分差 = −0.4，loss = 0.913，梯度更大。

**对比 RLHF：** 没有 reward model、没有采样循环、没有 critic；训练和 SFT 一样，每步只要对数据里的两个回答前向，再对 reference 前向（可以预先算好存起来）。

**Staff 层：**
- DPO 在数学上等价于「RM 为 BT、带 KL 约束」的最优解，但这是在偏好数据足够覆盖、policy 容量足够时的结论；实际是在固定数据集上做离线优化。
- 梯度里每对数据按「隐式 reward 排错的程度」加权：排错越多权重越大，排对的几乎不动。
- 它是离线训练：偏好对不是当前 policy 生成的，policy 走远后数据就过时，而且容易偏爱长回答。
