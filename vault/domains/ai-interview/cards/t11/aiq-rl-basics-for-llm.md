---
id: aiq-rl-basics-for-llm
node: t11.alignment-rlhf-pipeline
type: qa
step: 1
tags: [讲解]
---
## Q
**RL 基础 · policy、reward、advantage 在 LLM 里各是什么**｜讲解 · 必会

后面的 RLHF、PPO、DPO 都用强化学习（RL）的词。把 policy、action、reward、advantage 这几个词落到「LLM 生成一段回答」上，各指什么？

## A
**一句话：** RL 把「生成回答」看成一连串决策：每步选一个 token，整段回答结束后拿到一个分数，再回头调整每步选择的概率，让高分的选法更常出现。

```mermaid
flowchart TD
  A[prompt] --> B[policy 逐词生成]
  B --> C[完整回答]
  C --> D[reward 打一个分]
  D --> E[算每步 advantage]
  E --> F[调高或调低对应概率]
  F --> B
```

| 词 | 在 LLM 里 |
|---|---|
| policy | 模型本身：给定前文，输出下一个 token 的概率分布，记作 π(token \| 前文) |
| action | 选定的那个 token |
| state | prompt 加上已生成的 token |
| reward | 给整段回答的一个标量分，通常只在最后一个 token 上给 |
| advantage | 这个 token 比「平均水平」好多少 |

**advantage 为什么存在：** 一段回答只有一个总分，但有几百个 token。总分高，不代表每个 token 都选得好。advantage 把总分拆成「这一步比预期多拿或少拿了多少」：

```
A_t = (从 t 往后实际拿到的回报) − V(state_t)
V = 在这个 state 平均能拿到的回报的估计，由 critic 给出
```

A_t > 0：提高这个 token 的概率；A_t < 0：降低。减去 V 不引入偏差（梯度的期望不变），却大幅降低方差。

**数字例子：** prompt 是「法国首都？」，policy 在第一步给「巴黎」的概率是 0.6。整段回答拿到 reward 8，critic 估计这个 state 平均只能拿 5，所以 A = 8 − 5 = +3：「巴黎」这一步比预期好，下一轮把 0.6 调高（比如到 0.65）。如果这段回答只拿到 2，A = −3，同一步的概率就被调低。critic 估计得越准，A 就越干净地反映「这一步本身」好不好。

**Staff 层：**
- RL 和 SFT 的根本差别：SFT 的数据是别人写的，RL 的数据是模型自己采样的，所以训练分布随模型变化（on-policy）。代价是每一步都要先生成，生成通常是最贵的部分。
- 只有最后一个 token 有 reward 时，信用分配（credit assignment）很差：几百个 token 共享一个分，噪声大。引入 critic（估计 V 的模型）就是在缓解这件事；GRPO（对同一 prompt 采样一组回答，用组内 reward 的相对高低当 advantage）干脆不要 critic。
- policy 是概率分布，不是确定输出。RL 改的是分布，所以采样温度、重复采样都会影响训练信号。
