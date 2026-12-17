---
id: aiq-bradley-terry
node: t11.reward-model-bradley-terry
type: qa
step: 1
tags: [面试题, aiei::11.3]
---
## Q
**Reward model · Bradley-Terry loss**｜面试题 · 必会

RLHF 第二阶段用 Bradley-Terry loss 训练 reward model。展开讲讲：模型怎么从成对偏好里学会打分？

## A
**一句话：** Bradley-Terry 假设「A 比 B 好」的概率只取决于两者分数之差，用 sigmoid 把分差变成概率；训练就是让人选中的回答分数高过被拒的那个，loss 是这个概率的负对数。

```
P(y_w ≻ y_l ∣ x) = σ( r_φ(x, y_w) − r_φ(x, y_l) )        σ(z) = 1 / (1 + e^(−z))
L(φ) = − E_(x, y_w, y_l) [ log σ( r_φ(x, y_w) − r_φ(x, y_l) ) ]
```

x 是 prompt，y_w 是被选中的回答（winner），y_l 是被拒的（loser），r_φ 是 reward model，φ 是它的参数，≻ 读作「优于」。

| 分差 r_w − r_l | P(选对) | loss |
|---|---|---|
| +2 | 0.881 | 0.127 |
| +1 | 0.731 | 0.313 |
| 0 | 0.500 | 0.693 |
| −1 | 0.269 | 1.313 |

分差为负（排错了）时 loss 增长近似线性，所以排错的对子贡献大梯度；排对且分差大的对子几乎不再贡献。

**实现：** 把 prompt 加回答整段送进模型，从最后一个 token 的隐藏状态接一个线性层，输出标量。同一个 prompt 的两个回答各前向一次，只用分差算 loss。

**Staff 层：**
- **只有分差有意义：** 给所有分数加同一个常数，loss 不变。所以 reward 的绝对值没有含义，RL 阶段常要做 reward 标准化，不同 RM 的分数不能直接比。
- **标注噪声：** 标注员之间并不总是一致：InstructGPT 报告标注员互相一致约 73%（训练标注员 72.6%，留出标注员 77.3%）。RM 在留出偏好对上的准确率很难远高于这个量级；高得反常时，先查数据泄漏或长度捷径。
- **RM 学到的是人偏好的相关因素**：长度、格式、语气都和「被选中」相关，RM 会把它们当作质量，这是 reward hacking 的起点。常见处理：控制长度分布、在偏好数据里加入长短相反的对子。
- **RM 的规模：** InstructGPT 用 6B 的 RM 训练 175B 的 policy（175B 的 RM 训练不稳），所以小 RM 可行；但 RM 越小，policy 越快找到它的漏洞（过度优化的受控实验里，RM 越大越晚出问题）。

<details class="pt" markdown="1"><summary>追问</summary>

- **一次比较 2 个回答，信息够吗？** 一个 prompt 采 K 个回答让人排序，能产生 K(K−1)/2 个对子，标注成本只增加一点，这些对子共享同一个 prompt，常被放在同一个 batch 里防止过拟合。
- **为什么不直接回归人给的分数？** 人给的绝对分不一致，比较更稳；BT 只需要相对顺序。

</details>
