---
id: aid-sdd-pattern-choice
node: t09.sdd-agent-design-patterns
type: qa
step: 2
tags: [追问]
---
## Q
**SDD × agent 模式 · 选型写进 spec｜追问 · 必会**

三个 agent 协作，Supervisor、Swarm、Hierarchical 三种模式怎么选？选完怎么写进 spec，什么情况反而该退回单 agent？

## A
选型要写成**对比表加拒绝理由**：

| 维度 | Supervisor | Swarm | Hierarchical |
|---|---|---|---|
| 调度 | 中心式 | 去中心 | 树形 |
| 可解释性 | 高（有调度日志） | 低 | 中 |
| 单点故障 | Supervisor 挂全停 | 高可用 | 根节点单点 |
| 实现复杂度 | 低 | 高 | 中 |

**选 Supervisor：** 内容类产品不在乎 5 秒延迟，在乎错排，要能精确定位出错处。**拒绝 Swarm：** 只有 3 个 agent，去中心化没价值，只增加调试难度。**拒绝 Hierarchical：** 没有真实的多层需求，两层等价于 Supervisor。

**缓解写进验收：** Supervisor 无状态、失败即重启；每个 worker 30 秒超时；返回统一 `Result[T, E]`，E 分网络、逻辑、预算三类。

**职责隔离：** Reviewer 只评估不修改，Reviser 只修改不评估。同一个 agent 做两件事，会给自己改的东西打高分。

**退回单 agent：** 任务拆开后每个子任务都要完整上下文；项目不到半年或不超过三人；业务规则每两周就变，多 agent 要同步契约，会拖死你。

<details class="pt" markdown="1"><summary>出处</summary>

week3/specs/multi-agent-patterns.md；week3/code/AGENTS.md；week3/advance/05-什么情况该退回单Agent.md

</details>
