---
id: aiq-rl-in-pipeline
node: t06.rl-llm-pipeline
type: qa
step: 1
tags: [面试题, aiei::6.8]
---
## Q
**RL · 在 LLM 训练流水线里的位置**｜面试题 · 必会

强化学习在 LLM 训练中用在哪一步？RLHF 怎么做？为什么不继续用监督学习？

## A
**一句话：** RL 用在 SFT 之后：模型自己生成回答，一个**奖励信号**打分，更新模型让高分回答更可能出现。它优化的是“结果好不好”，不是“照抄示范”。

```mermaid
flowchart TD
  A[prompt] --> B[模型生成多条回答]
  B --> C[奖励打分]
  C --> D[RL 更新 policy]
  D --> E[KL 限制偏离参考模型]
  E --> B
```

**RLHF 两步：**
1. **训练 reward model：** 人对同一 prompt 的两个回答选更好的，reward model 学着给回答打标量分。偏好用 Bradley-Terry 建模：`P(A 胜 B) = σ(r_A − r_B)`。分差 1.0 时 P = 0.731。
2. **用 RL 优化 LLM：** 模型（此时叫 policy，即被训练的那个 LLM）生成，reward model 打分，用 PPO 或 GRPO 这类算法更新。加一个 **KL 惩罚**，不让模型偏离 SFT 版本太远，防止它钻 reward model 的空子（reward hacking）。

**为什么不继续监督：** 人更擅长判断“A 比 B 好”，不擅长写出最优回答。偏好比示范便宜、也更可靠；RL 还能让模型从自己的输出里学，而不是只模仿别人。

**常被混淆的两个替代做法：**
- **DPO：** 直接用偏好对训练，跳过显式 reward model 和采样循环。
- **GRPO：** 对同一 prompt 采样一组回答（如 4 条，奖励 [1, 0, 0, 1]，均值 0.5，标准差 0.5），用组内标准化得到优势 [1, −1, −1, 1]。它去掉的是 **value/critic 网络**，不是奖励本身：奖励仍然来自 reward model 或规则校验器。

**Staff 层：**
- 推理类 RL（数学、代码）常用**可验证奖励**：答案对不对、单测过没过，由程序判定，不需要 reward model，比学出来的打分器难钻空子（校验器也有漏洞，比如针对测试用例硬编码），是近两年推理模型进步的重要驱动，具体占比各家没有公开。
- RL 一步里最贵的是**生成（rollout）**，不是更新；吞吐受推理速度和长尾长度限制。
- Reward hacking 的信号：reward 持续升而人评或独立指标不升，回答变长或套路化；用 KL 预算和独立评测同时盯。
