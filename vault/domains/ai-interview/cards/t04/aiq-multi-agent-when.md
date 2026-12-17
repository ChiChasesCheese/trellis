---
id: aiq-multi-agent-when
node: t04.multi-agent
type: qa
step: 1
tags: [面试题, aiei::4.20]
---
## Q
**Multi-agent · 什么时候用**｜面试题 · 必会

什么时候应该采用 multi-agent 架构？

## A
**一句话：** 默认单 agent：好建、好调试、好评测。只有能指出一个具体瓶颈、而多 agent 协作正好能解决，才拆。

| 理由 | 说明 |
|---|---|
| Context 管理 | 信息量大到一个 agent 装不下或会分心，拆成上下文更窄的子 agent，只回传结论 |
| 专业分工 | 子任务需要不同的工具、prompt 或模型，专精的比通才好 |
| 并行 | 独立子任务同时跑，缩短端到端延迟 |
| 质量 | 让别的 agent 评审、验证、辩论，用于高风险任务 |

```mermaid
flowchart TD
  A[单 agent 够用吗] -->|够| B[不拆]
  A -->|不够| C{瓶颈是什么}
  C -->|context 太大| D[子 agent 隔离上下文]
  C -->|要并行| E[并行 worker]
  C -->|质量不够| F[评审 agent]
```

**Staff 层：**
- 成本：每个 agent 都要自己的 context 和多轮调用，multi-agent 的 token 用量通常是单 agent 的数倍；公开报道过的多 agent 研究系统用到约 15 倍于普通对话。收益必须能覆盖它，所以适合价值高、能并行的任务。
- **读可以并行，写要谨慎：** 多个 agent 并行搜集信息很顺，但并行修改同一份产物（代码、文档）容易互相冲突、各自做出不一致的假设。
- 子 agent 之间不共享隐含上下文，一次交接丢的细节会在下游被放大；给出任务描述时要包含目标、约束和已知结果。
- 先试替代方案：更好的工具、更好的 prompt、workflow 加 routing，往往比 multi-agent 更便宜地解决同一个瓶颈。
