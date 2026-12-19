---
id: ind-hd-rollout
node: human-data.terms.rollout
type: qa
step: 1
---
## Q
**trajectory、rollout、pass@k · 行业里怎么说**｜面试题 · 必会

trajectory 和 rollout 是一回事吗？「每题 64 次 rollout」是什么意思？pass@k 和 pass^k 差在哪？

## A
**一句话：** trajectory 是一次尝试的完整记录；rollout 是产生它的那次采样，行业里常当同义词；pass@k 问「k 次里至少一次成」，pass^k 问「k 次全成」。

```mermaid
flowchart TD
  A[一个任务] --> B[rollout 1]
  A --> C[rollout 2]
  A --> D[rollout 64]
  B --> E[trajectory 加奖励]
```

- **trajectory：** 一次尝试里所有状态和动作的序列，τ = (s0, a0, s1, a1, …)（OpenAI Spinning Up 的写法）。对 LLM agent：这次尝试里每条模型消息、工具调用和工具结果。APEX-Agents 共跑了 30,720 条：8 个模型各跑每个任务 8 次，480 个任务，8 × 8 × 480 = 30,720。
- **rollout：** 模型在一个任务上的一次采样运行，产出一条 trajectory 和一个奖励。Spinning Up 把「trajectory（episode、rollout）」当同义词。「每题 64 次 rollout」是对同一个任务独立尝试 64 次。
- **pass@k 与 pass^k：** 前者是「至少一次成功」，衡量能力上限；后者是「k 次全成功」，衡量可靠性。

**例（APEX-Agents，Gemini 3 Flash）：** Pass@1 24.0%，Pass@8 36.7%，Pass^8 13.4%。八次里至少成一次的有三成七，八次全成的只有一成三：同一个模型，说能力和说可靠性差了近三倍（36.7 ÷ 13.4 ≈ 2.7）。

**Staff 层：**
- 汇报时要说清用的哪一个：pass@8 适合有判分器的训练场景（试几次挑对的），pass^8 适合要上线服务用户的场景（每次都要对）。
- 一个 rollout 就是一次完整的 agent 运行，成本按它计：64 次乘 480 个任务就是三万多条轨迹的算力和沙箱时间。

<details class="pt" markdown="1"><summary>追问</summary>

- **一条 trajectory 里该存什么？** 每条消息、工具调用与结果、最终状态和奖励，之后才能做轨迹审计和复现。

</details>
