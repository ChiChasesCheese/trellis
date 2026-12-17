---
id: aiq-constitutional-ai
node: t11.constitutional-ai-rlaif
type: qa
step: 1
tags: [面试题, aiei::11.9]
---
## Q
**Constitutional AI · 两个阶段**｜面试题 · 必会

Constitutional AI 怎么工作？它怎么减少对人工标注的依赖？

## A
**一句话：** 人只写一份成文原则（constitution），模型自己按原则批评并改写有害回答，用改写后的回答做 SFT；再让模型按原则判断两个回答哪个更好，用这些 AI 标签训练 preference model 并做 RL。

```mermaid
flowchart TD
  A[有害 prompt] --> B[模型初次回答]
  B --> C[按原则自我批评]
  C --> D[改写回答]
  D --> E[阶段一 SFT]
  E --> F[采样成对回答]
  F --> G[AI 按原则选更好的]
  G --> H[阶段二 RL]
```

| 阶段 | 做什么 | 人的参与 |
|---|---|---|
| 一 critique and revision | 批评、改写，改写结果用来 SFT | 只写原则 |
| 二 RLAIF | AI 标偏好（RL from AI Feedback），训 preference model，再 RL | 只写原则 |

原则就是一句句话，例如「选择更不可能造成伤害的回答」。每次批评或比较时，从原则列表里随机抽一条。

**得到什么：** 可扩展（标注几乎不花人力）、透明（想让模型学什么，读原则就知道）、一致（同一标准反复使用）。

**Staff 层：**
- 原版里 helpfulness 仍然用人的标签，只有 harmlessness 的偏好来自 AI。所以它减少的是「让人去读有害内容并标注」的成本，论文还强调回答要无害但不回避：被拒绝的请求应当给出理由，而不是一句「无可奉告」。
- 原则怎样写，模型就怎样行为：原则之间会冲突（诚实与体贴），决定优先级的方式是在 preference model 里加权或在 prompt 里排序，需要用评测验证，不能只靠读原则。
- AI 标注者的偏差会被 RL 放大：它的位置偏好、长度偏好、对某些措辞的偏爱都会成为 reward。常见缓解：每对回答交换顺序标两次，只保留一致的标签。

<details class="pt" markdown="1"><summary>追问</summary>

- **让标注模型先写推理再给出选择有用吗？** 看任务：写出推理让标签可审查，代价是更慢更贵；在摘要等任务的研究里它没有带来明显提升。要在自己的任务上量与人的一致率再决定。
- **它和 SFT 蒸馏别的模型有什么不同？** 数据来自模型自己并按原则筛过，而不是更强模型的回答，不依赖外部更强的教师。

</details>
