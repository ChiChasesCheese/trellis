---
id: aiq-eval-lifecycle
node: t05.evaluation-axes
type: qa
step: 1
tags: [讲解]
---
## Q
**Evaluation · 贯穿生命周期**｜讲解 · 必会

模型从预训练到上线，评测在每个阶段各测什么？为什么「训练完跑一遍 benchmark」不够？

## A
**一句话：** 每个阶段回答的问题不同，所以用的工具也不同；上线后评测不会停，因为线上流量的分布和你的测试集不一样。

```mermaid
flowchart TD
  A[预训练] --> B[微调]
  B --> C[对齐]
  C --> D[上线]
  A -.- A1[通用 benchmark]
  B -.- B1[任务专用测试集]
  C -.- C1[helpful 与 safety]
  D -.- D1[线上监控与反馈]
```

| 阶段 | 问题 | 典型手段 |
|---|---|---|
| 预训练 | 能力有多强 | perplexity、MMLU、HumanEval |
| 微调 | 学会目标行为了吗 | 任务测试集、golden set |
| 对齐 | 有用且安全吗 | LLM judge、人类偏好、red-teaming |
| 上线 | 真实用户满意吗 | 抽样 judge、用户反馈、shadow |

**为什么一次不够：**
- 每次改 prompt、检索、模型版本，都可能让旧行为回退（regression），所以评测要能自动重跑。
- 上线后的失败反过来变成新的测试用例，测试集是活的。

**Staff 层：**
- 评测的粒度分两层：**模型**（换基座时用）和**系统**（prompt + 检索 + 工具 + 模型；产品真正交付的）。线上出的事故多数在系统层，模型层的分数看不见。
- 每个阶段的结论只对该阶段的分布成立：预训练 benchmark 的高分不能推出你的业务任务够用。
