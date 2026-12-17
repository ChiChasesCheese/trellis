---
id: aiq-workflow-vs-agent
node: t04.agent-loop-cot-react-plan-and-execute
type: qa
step: 1
tags: [讲解]
---
## Q
**Workflow vs agent · 谁控制流程**｜讲解 · 必会

workflow 和 agent 的区别是什么？常见的 workflow 模式有哪些？面试里设计系统时该先选哪个？

## A
**一句话：** 区别只有一个：**谁决定下一步**。workflow 的步骤和分支由开发者写死，只在某些步骤里调用模型；agent 由模型在运行时决定调哪个工具、什么顺序、何时停。用了工具不等于 agent。

| 模式 | 做法 | 适合 |
|---|---|---|
| Prompt chaining | 固定顺序，上一步输出是下一步输入 | 任务能分成稳定的阶段 |
| Routing | 先分类，再送到对应的处理器或模型 | 不同类型的请求逻辑和成本不同 |
| Parallelization | 独立子任务并行，再汇总 | 要降延迟，或要多个视角互相校验 |
| Orchestrator-workers | 中心模型按输入动态拆任务、分给 worker | 子任务数量和种类事先不知道 |
| Evaluator-optimizer | 一个生成、一个评审，循环到合格 | 有清晰的评判标准，修改能提高质量 |

前三种结构完全固定；后两种开始带 agent 的味道，但整体结构仍是事先设计好的。

**怎么选：** 从最简单的开始：单次调用加 RAG，不够就上固定 workflow，再加 routing 或迭代检索，只有路径真的无法事先枚举时才用 agent loop。

**Staff 层：**
- 用可靠性算账：每步成功率 95%，串联 10 步，整体只有 0.95¹⁰ ≈ 60%。agent 的步数不固定，更难估；这是「能用 workflow 就别用 agent」的数学原因。
- 实践里多是混合：workflow 当骨架，在一两个不确定的步骤里放有预算上限的 agent。
- 可观测和评测也更省事：workflow 每一步可以单独写测试，agent 只能评整条轨迹。
