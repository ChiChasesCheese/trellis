---
id: aiq-mcts-llm
node: t12.mcts-llm
type: qa
step: 1
tags: [面试题, aiei::12.12]
---
## Q
**MCTS · 在 LLM 推理里的角色**｜面试题 · 加分

Monte Carlo Tree Search（MCTS）在 LLM 推理里扮演什么角色？为什么 R1 一类模型没有用它？

## A
**一句话：** MCTS 把推理当成树搜索：节点是部分推理链，动作是写下一步，用 value 估计（PRM、value model 或跑完看答案对不对）决定往哪扩展。它在推理时可以替代 best-of-N，也可以用来生成训练数据；但动作空间是自然语言，评估函数又难训，所以主流 reasoning model 选择了把「回溯」直接写进一条长思考里。

```mermaid
flowchart TD
  A[选择 UCB 选子节点] --> B[扩展 生成候选步骤]
  B --> C[评估 PRM 或 rollout]
  C --> D[回传 更新路径分数]
  D --> A
```

选择阶段常用 UCT 分数，在已知好的分支（利用）和访问少的分支（探索）之间权衡：

```
UCT(child) = Q(child) / n(child) + c · sqrt( ln N(parent) / n(child) )
```

Q 是累积价值，n 是访问次数，c 控制探索。

**挑战：** 每个「动作」是一整句自然语言，分支因子无穷；rollout 要生成到答案，贵；需要靠谱的步骤级评估。有了 PRM 可以省掉大部分 rollout。

**Staff 层：**
- rStar-Math 一类工作用 MCTS 生成并筛选经过逐步验证的推理轨迹，反过来训练小模型和打分模型，也就是 MCTS 用在数据生成，而不是线上推理。
- DeepSeek-R1 论文把 MCTS 列为没做成的尝试：token 的搜索空间比下棋大得多，限制节点数会陷入局部最优，value model 又很难训得足够好。
- 现在的趋势是搜索被「摊平」进单条序列：模型自己写 "Wait" 并回头，等于在一条链里做隐式的回溯，不需要显式的树，也不需要在服务端维护搜索状态，部署简单得多。
- 树搜索难做 batching 和 KV cache 复用，延迟不可预测；线上更常见的是 best-of-N 加 verifier。
