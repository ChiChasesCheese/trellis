---
id: aiq-r1-pipeline
node: t12.deepseek-r1-pipeline
type: qa
step: 1
tags: [面试题, aiei::12.10]
---
## Q
**R1 式多阶段 pipeline · 组件怎么拼起来**｜面试题 · 必会

RLVR、reward、GRPO、format reward 这些零件，在一个完整的 reasoning model 训练流程里怎么组合？为什么要多阶段？

## A
**一句话：** 四阶段：冷启动 SFT 定格式，推理 RL（GRPO 加规则奖励）提能力，rejection sampling 加 SFT 把能力蒸成干净的模型，最后全场景 RL 补上有用性和安全。纯 RL（R1-Zero）推理很强但可读性差，多阶段是为了把 RL 的推理能力和 SFT 的格式、通用能力合在一起。

```mermaid
flowchart TD
  A[Base model] --> B[1 冷启动 SFT]
  B --> C[2 推理 RL]
  C --> D[3 拒绝采样 SFT]
  D --> E[4 全场景 RL]
  E --> F[最终模型]
```

| 阶段 | 做什么 | 用到的零件 |
|---|---|---|
| 1 | 几千条高质量长 CoT 微调 | SFT，教格式 |
| 2 | 数学、代码、逻辑上 RL | GRPO、accuracy 和 format 奖励、语言一致性奖励 |
| 3 | 用阶段 2 的模型采样，筛出正确可读的轨迹，加通用数据，从基础模型重新 SFT | rejection sampling |
| 4 | 再做一轮 RL，加入有用性和安全 | 规则奖励加偏好 reward model |

**要点：** 阶段 3 的 SFT 是对 base model 重新开始，不是接着阶段 2 的权重继续训；论文里这一阶段大约是 60 万条推理样本加 20 万条非推理样本。不能用规则判的样本（写作类）用另一个模型当 judge 辅助筛。

**Staff 层：**
- **为什么冷启动：** R1-Zero 的问题是输出可读性差、语言混用，早期 RL 也不稳定。少量干净的示范让 RL 从一个合理的起点出发。
- **阶段 3 是质量关口：** 它把「RL 里学来的行为」转成监督数据，能同时过滤掉冗长、混杂语言的轨迹，这比继续 RL 去惩罚它们更可控。
- **可复现的启示：** 每个阶段的数据质量比算法细节更影响结果。要自己做的话，先在小模型上跑通 SFT 加 RLVR，再决定要不要做后两个阶段。
