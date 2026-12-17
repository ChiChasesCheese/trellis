---
id: aiq-rag-control-patterns
node: t04.agentic-rag-static-rag
type: qa
step: 1
tags: [讲解]
---
## Q
**RAG 控制结构 · linear 到 looping**｜讲解 · 必会

在不上完整 agent 的前提下，可以给基础 RAG 加哪些控制点？

## A
**一句话：** 基础 RAG 是 linear：每个 query 走同一条 retrieve → generate 路径，检索再差也照样生成。可以逐步加决策和反馈，而路径仍由开发者预先设计。

| 模式 | 加了什么 | 解决什么 |
|---|---|---|
| Linear | 无 | 基线 |
| Conditional | 先判断要不要检索 | 常识问题不浪费检索 |
| Branching | 多个来源或检索器并行，合并后再生成 | 数据分散在不同库 |
| Looping | 检查证据够不够，不够就改写 query 再查 | 一次检索不足以回答 |

```mermaid
flowchart TD
  Q[query] --> R[检索]
  R --> J{证据够吗}
  J -->|够| G[生成]
  J -->|不够| W[改写 query]
  W --> R
```

Looping 最接近 agentic RAG，但循环仍然是预先写好的检索流程；agentic RAG 把这些决定交给模型本身。

**Staff 层：**
- 按 query 分布一步步加，不要一上来全开：先看日志里有多少 query 属于「不需要检索」「单源不够」「一次不够」，用哪一类就上哪一种。
- 每加一个控制点就多一个判断步骤，那个判断本身会出错（误判不需要检索）；它的准确率要单独评测。
- looping 要设最大轮数，否则一个永远「不够」的 query 会无限重试。
