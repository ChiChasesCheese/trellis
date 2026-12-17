---
id: aiq-reasoning-distillation
node: t12.reasoning-distillation
type: qa
step: 1
tags: [面试题, aiei::12.15]
---
## Q
**Reasoning distillation · 和 RL 怎么选**｜面试题 · 必会

reasoning distillation 怎么做？什么时候比直接对小模型做 RL 更合适？

## A
**一句话：** 让大 reasoning model 解很多题，把答对的完整推理轨迹筛出来，对小模型做 SFT。学生学到的不止答案，还有拆题、验证、按难度控制长度的习惯。小模型自己用 RL 很难探索出这些策略，所以小模型上蒸馏通常比 RL 更划算。

```mermaid
flowchart TD
  A[题库] --> B[大模型生成轨迹]
  B --> C[筛出正确轨迹]
  C --> D[题 轨迹 答案 三元组]
  D --> E[小模型做 SFT]
  E --> F[带 thinking 的小模型]
```

**证据：** R1 论文里 DeepSeek-R1-Distill-Qwen-7B 在 AIME 2024 上是 55.5%，只做了 SFT，没有 RL。论文还对 32B 的 Qwen 做对照：直接大规模 RL 约 47%，蒸馏 R1 轨迹约 72.6%。

| | 蒸馏 | 直接 RL |
|---|---|---|
| 需要什么 | 一个强 teacher 和它的轨迹 | verifier 和大量 rollout |
| 成本 | SFT，便宜 | 生成多，贵 |
| 上限 | 不超过 teacher | 理论上能超过 |
| 适合 | 小模型，部署受限 | 前沿模型，要推新上限 |

**Staff 层：**
- **学生的天花板就是 teacher：** 蒸馏拿不到比 teacher 更强的策略；要推高上限，必须有人先做大规模 RL。所以它是「分发」推理能力，不是「发明」。
- **数据要点：** 只留正确且可读的轨迹；去掉语言混用；按题目难度均衡采样，否则学生学到的「平均思考长度」会偏。
- **合规：** 用闭源模型的输出来蒸馏，常违反服务条款；用开放权重且许可证允许的 teacher 才稳妥。
- **先蒸馏再 RL：** 蒸馏之后的小模型可以再做 RLVR，往往还能涨；R1 论文没有对蒸馏模型做 RL，是留给后续工作的空间。
