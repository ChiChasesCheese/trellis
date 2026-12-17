---
id: aiq-multi-agent-patterns
node: t04.multi-agent
type: qa
step: 2
tags: [面试题, aiei::4.21]
---
## Q
**Multi-agent · 协调模式**｜面试题 · 追问

multi-agent 设计里有哪些协调模式？各自的取舍？

## A
**一句话：** 三种基本形态：manager-worker（中心调度）、peer-to-peer（平等通信）、debate / critique（互相批评）。实际常混用。

```mermaid
flowchart TD
  M[Manager] --> W1[Worker 检索]
  M --> W2[Worker 分析]
  M --> W3[Worker 写作]
  W1 --> M
  W2 --> M
  W3 --> M
```

| 模式 | 好在 | 坏在 |
|---|---|---|
| Manager-worker | 控制流显式，好推理、好调试 | manager 是瓶颈和单点，质量取决于它 |
| Peer-to-peer | 灵活，适合天然分散的专家 | 协调复杂；重复劳动、丢上下文、难解决冲突 |
| Debate / critique | 多个解答互相挑错，更稳健 | 慢、贵，没有明确的停止规则就不收敛 |

**混用：** manager-worker 里高风险决策加一步 debate；peer-to-peer 里意见不一时升级给 manager。

**Staff 层：**
- 先选**最中心化**的、能满足需求的那种：越去中心，越难测试和复现。多数生产系统的默认答案是 manager-worker。
- manager 的 context 会随 worker 回传而膨胀；要求 worker 只回传结构化的结论加证据指针，而不是完整过程。
- debate 的收益主要来自**独立性**：如果几个 agent 用同一个模型、同一个 prompt，只是换个角色名，错误是相关的，批评发现不了共同的盲点。用不同模型、不同信息来源或不同的任务角度。
- 一定要写清**谁有最终决定权**和**什么时候结束**（轮数或 consensus 判据）。
