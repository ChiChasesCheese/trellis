---
id: aiq-rlhf-vs-dpo
node: t11.dpo-rlhf-vs-dpo
type: qa
step: 2
tags: [面试题, aiei::11.8]
---
## Q
**RLHF vs DPO · 怎么选**｜面试题 · 必会

DPO 更简单，为什么前沿实验室还在用 RL？什么情况下你仍然选 RLHF？

## A
**一句话：** DPO 是**离线**训练：只拿一份固定的偏好数据来学。RLHF 是**在线**训练：模型边生成边打分。前沿模型要的是在线信号、可以复用的 reward model，以及多个目标一起优化，这些 DPO 给不了。

| | RLHF（PPO） | DPO |
|---|---|---|
| 训练时需要的模型 | 4 个：policy、reference、reward、critic | 2 个：policy、reference |
| 数据 | 模型当场生成，reward model 当场打分 | 事先收集好的偏好对 |
| 信号 | 连续的分数，可以叠加多个目标 | 只有「A 比 B 好」 |
| 工程成本 | 高：要采样、调超参，训练容易不稳 | 低：和 SFT 一样训练 |

**仍然选 RL 的情况：**
- **奖励能自动验证**（数学、代码、单元测试）：用 RLVR（RL with Verifiable Rewards：奖励由程序判定，比如答案对不对、测试过没过）在线训练；DPO 只吃成对偏好：要用就得先把「对/错」改造成偏好对，二值信号被压成一次比较，损失了在线探索。
- **有多个目标要平衡**：比如有用性、安全性、长度，每个目标一个 reward，加权调整。
- **规模最大、标注预算充足**：在线生成的数据跟着当前模型走，没有分布偏移；reward model 一次训好可以反复用，DPO 的偏好对用完就要重标。

**Staff 层：**
- DPO 的偏好对通常由另一个模型生成，和当前 policy 的分布不一致（off-policy：数据不是被训练的模型自己生成的），policy 走远后数据就过时。常见的折中是 **iterative / online DPO**：每轮用当前模型重新生成回答、重新标注（常用 reward model 或 AI 打分），再跑一轮 DPO。
- DPO 的已知问题：被选中的回答，概率也可能一起下降（loss 只看两者的差）；模型会偏向写长回答。所以评测时要盯长度和格式。
- 实际的流程常常是混合的：SFT → DPO 先对齐风格 → RLVR 或 RLHF 提能力。
