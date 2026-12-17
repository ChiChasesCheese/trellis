---
id: aiq-reasoning-vs-standard
node: t12.reasoning-model-llm
type: qa
step: 1
tags: [面试题, aiei::12.1]
---
## Q
**Reasoning model · 和普通 LLM 的区别**｜面试题 · 必会

reasoning model 和普通 LLM 的区别是什么？架构不一样吗？thinking tokens 到底起什么作用？

## A
**一句话：** 架构一样，都是自回归 transformer。区别是 reasoning model 被训练成先生成一段 thinking tokens（草稿），再给最终回答，而且草稿多长由它按题目难度自己决定。普通 LLM 靠 prompt（"let's think step by step"）临时诱导出推理，reasoning model 是用 reinforcement learning 把这个习惯训进了权重。

```mermaid
flowchart TD
  A[prompt] --> B{模型类型}
  B -->|普通 LLM| C[直接写答案]
  B -->|reasoning model| D[thinking tokens]
  D --> E[检查与回溯]
  E --> F[最终答案]
```

**为什么草稿有用：** 每生成一个 token 只过一遍固定层数的网络，计算深度是固定的。thinking tokens 把中间结果写出来再读回去，n 个 token 就相当于串行多做 n 轮计算。所以多步推理、规划、代码、数学这类题受益最大。

| | 普通 LLM | Reasoning model |
|---|---|---|
| 推理来源 | prompt 诱导 | RL 训进权重 |
| 输出长度 | 基本固定 | 随难度变化 |
| 延迟与成本 | 低 | 高，thinking tokens 按输出计费 |
| 草稿可见性 | 无草稿 | 各家不同：完整、摘要或隐藏 |

**Staff 层：**
- 现在它更像一种模式而不是一类模型。Claude 的 extended thinking、DeepSeek-V3.1 之后的 thinking 开关、OpenAI GPT-5 的 reasoning effort 都是同一个模型里调推理量，不再是单独的 o 系列。选型时问的是「这个请求开多大的 thinking budget」。
- 成本要算 thinking tokens：假设一次请求输出 8,000 个 thinking tokens，解码速度 50 tokens/s，光思考就是 160 秒，还不含答案；而且这些 token 的 KV cache 一路占着显存。交互式场景必须设上限或路由。
- 草稿不等于模型真实的计算过程（见 unfaithful CoT），不要把它当可审计的解释。

<details class="pt" markdown="1"><summary>追问</summary>

- **只靠 prompt 加 CoT 为什么不够？** 模型没被训练过「何时停、何时回头检查」，长链上容易偏题或提前下结论；RL 用最终对错做奖励，才逼出验证和回溯。

</details>
