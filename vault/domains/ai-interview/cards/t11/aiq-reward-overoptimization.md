---
id: aiq-reward-overoptimization
node: t11.reward-hacking
type: qa
step: 2
tags: [讲解]
---
## Q
**Reward 过度优化 · 代理分与真实分的分叉**｜讲解 · 加分

优化 reward model 的分数，优化得越狠，真实质量是不是一路升？有没有一个量化的画面？

## A
**一句话：** 不是。用一个更大的「gold」reward model 当真实标准、较小的 proxy RM 当训练目标，实验里 proxy 分数一路上升，gold 分数先升后降。分叉的位置随 KL 增大而出现，proxy RM 越大，分叉越晚。

```
横轴：policy 与初始 policy 的 KL 距离（优化了多狠）
proxy 分：  一直上升
gold 分：   先升，到达峰值后下降
```

这个现象来自对 best-of-N（生成 N 个回答，用打分器挑最好的一个）采样和 RL 两种优化方式的受控实验：用 gold RM 的标签训练 proxy，再用 proxy 优化 policy，同时记录 gold 分。结论：
- 过度优化是 RM 的问题：RM 越大、偏好数据越多，gold 的峰值越高、出现得越晚。
- 峰值之后继续优化，等于在拟合 proxy RM 的误差，而不是人的偏好。

**工程含义：**

| 做法 | 目的 |
|---|---|
| 监控 KL | KL 是「优化了多狠」的代理变量 |
| 早停 | 选在 gold 还没降的 checkpoint |
| 独立的评测 RM 或人评 | 训练用的 RM 不能同时当验收 |
| 更大更多的 RM 数据 | 把分叉点推远 |

**Staff 层：**
- best-of-N 和 RL 对应的 KL 不同：N 个里选最好那个的 KL 约为 log N − (N−1)/N，N = 16 时约 1.8 nat，所以 best-of-16 只偏离 reference 一点。受控实验里，同样的 KL 下 best-of-N 拿到的 gold 分比 RL 高：RL 的 KL 效率更差，更快进入过度优化。
- 没有 gold RM 的真实系统里，人评和下游指标就是 gold；它们昂贵，所以抽样、定期评，不是每步评。
- 集成多个 RM 取平均或取最小，能压住单个 RM 的特异性漏洞，但共享的盲点（都偏爱长回答）压不住。
