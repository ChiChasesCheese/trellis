---
id: aiq-dpo-variants
node: t11.dpo-rlhf-vs-dpo
type: qa
step: 1
tags: [面试题, aiei::11.7]
---
## Q
**DPO 变体 · IPO、KTO、ORPO、SimPO**｜面试题 · 追问

DPO 之后出了哪些变体？各自修补 DPO 的什么问题？

## A
**一句话：** 每个变体拆掉 DPO 的一个假设或一个部件：IPO 给偏好差加上界，KTO 只要好/坏的单条标签，ORPO 把 SFT 合并进去，SimPO 去掉 reference model。

| 方法 | 改了什么 | 解决的问题 |
|---|---|---|
| IPO | 用回归到固定间隔的 loss 代替 log-sigmoid | DPO 在偏好几乎确定时把差距推向无穷、过拟合 |
| KTO | 单条回答加「好/坏」标签，不需要成对 | 成对数据贵，线上天然有的是点赞点踩 |
| ORPO | SFT loss 加一项 odds ratio 偏好项，一次训完 | 省掉独立的 SFT 阶段和 reference |
| SimPO | 用回答的平均 log 概率当 reward，加目标间隔 | 去掉 reference，并缓解对长度的偏爱 |

**各自怎么想：**
- **IPO：** DPO 隐含 Bradley-Terry 假设，数据里偏好若是确定的（赢的概率 1），最优解要求 reward 差无穷大。IPO 让差距靠近一个固定目标值，对噪声标签更稳。
- **KTO：** 用 Kahneman-Tversky 的前景理论：人对损失比同等收益更敏感，loss 里坏样本的权重不同于好样本，不需要同一个 prompt 的一对回答。
- **ORPO：** 在 SFT 的交叉熵上加一项，让被选回答相对被拒回答的 odds 更大；只需要 policy 一个模型。
- **SimPO：** 把 log π(y|x) 除以长度 |y| 作为 reward，与生成时按平均概率排序一致，不用 reference。

**Staff 层：**
- 这些方法在不同基准上的排名并不稳定：很多结论依赖具体数据、超参和评测（尤其是 judge 评测的长度偏好），没有一个方法普遍胜出。选型看约束：只有点赞点踩用 KTO，想省显存用 SimPO 或 ORPO，噪声大用 IPO。
- 去掉 reference 就失去显式的拴住：SimPO、ORPO 靠学习率、epoch 和数据质量控制漂移，更要盯能力退化。
- 评测变体时要控制回答长度，否则比的只是谁更长。
