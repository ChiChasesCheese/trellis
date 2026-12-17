---
id: aiq-agent-observability
node: t04.agent-observability-evaluation
type: qa
step: 2
tags: [面试题, aiei::4.24]
---
## Q
**Agent observability · trace 什么、量什么**｜面试题 · 必会

线上怎么观测和评估 agent 系统？trace 里要记什么，要量哪些指标？

## A
**一句话：** agent 的失败常是多步累积的，同一个请求每次路径都可能不同，所以要记录完整的执行轨迹，而不只是最终输出；再从轨迹里算指标。

```mermaid
flowchart TD
  R[请求 trace id] --> L[LLM 调用 prompt 输出]
  R --> V[检索 query 文档 分数]
  R --> T[工具 参数 结果 耗时 错误]
  R --> S[状态 记忆更新 重试 停止原因]
  L --> D[结构化存储]
  V --> D
  T --> D
  S --> D
```

**trace 至少包含：** 所有 LLM 调用（prompt、输出、元数据、token）；所有检索（query、取回文档、分数、重排结果）；所有工具调用（名称、参数、返回、耗时、错误）；状态变化（记忆更新、planner 决定、重试、停止条件）。事件要有时间戳、父子关系、request id 和任务级 metadata，之后才能查询和聚合。

**指标分三组：**

| 组 | 指标 |
|---|---|
| 业务结果 | task success rate、cost per task |
| 系统效率 | 步数相对任务复杂度、端到端和每步延迟分位数 |
| 运行可靠性 | tool 成功率、retry 率、escalation 率、失败构成（检索、工具、超时、策略拦截、推理） |

**Staff 层：**
- 看**分布和分位数**，不看均值：p95 步数、撞到步数上限的比例、步数多的任务是否答对率更低。
- 失败归因要自动化：给每条失败的轨迹打标签（检索无结果、工具报错、循环、被拦截），按标签画趋势，才知道该修哪里。
- trace 里有用户数据和凭证：入库前脱敏，按保留期限和权限控制访问；这是合规面。
- 把线上失败的轨迹回收成回归测试集，每次改 prompt、模型或工具都跑；这是 agent 迭代的主要闭环。
