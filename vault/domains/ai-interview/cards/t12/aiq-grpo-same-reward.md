---
id: aiq-grpo-same-reward
node: t12.grpo-advantage-group
type: qa
step: 2
tags: [面试题, aiei::12.8]
---
## Q
**GRPO · 一组奖励全相同**｜面试题 · 追问

GRPO 训练时，某个 prompt 采样出的一组回答拿到的奖励全一样（全对或全错），会发生什么？这是 bug 吗？

## A
**一句话：** 组内 advantage 全为 0，这个 prompt 对 policy 的梯度贡献为 0。这不是 bug：全对说明已经学会，全错说明组内没有可以对比的好答案。结果是训练信号自动集中在模型「有时对、有时错」的那一档难度上。

**公式：** 同一个 prompt 采样 G 个回答，奖励 r₁…r_G：

```
A_i = (r_i − mean(r)) / (std(r) + ε)
```

奖励全相同 → 每个 rᵢ − mean = 0 → Aᵢ = 0。分母里的 ε 防止除以 0。

**Staff 层：**
- **不完全是 0：** 原版 GRPO 的 loss 里还有 KL penalty（对 reference model 的约束）。advantage 为 0 时，这一项照样产生梯度，把 policy 往 reference 拉。后来不少做法去掉了 KL 项。
- **浪费算力：** 全对或全错的组白采样了，一个 batch 里有效的 prompt 变少，梯度噪声变大。改进做法（dynamic sampling）会丢掉这些组，继续采样，直到 batch 里全是有信号的组。
- **难度偏置：** 除以组内 std，会放大「几乎全对或几乎全错」那些组的 advantage。有的改进版本直接去掉了这个除法。
- **G 怎么选：** G 越大，越不容易碰巧全相同，能拿到信号的难度范围越宽，但每个 prompt 的采样成本按 G 线性增长。

<details class="pt" markdown="1"><summary>追问</summary>

- **怎么用这个性质设计课程（curriculum）？** 记录每个 prompt 的通过率，优先采样通过率在 20%–80% 之间的题，太容易和太难的题先放一边。

</details>
