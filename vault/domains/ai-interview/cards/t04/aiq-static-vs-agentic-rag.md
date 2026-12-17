---
id: aiq-static-vs-agentic-rag
node: t04.agentic-rag-static-rag
type: qa
step: 2
tags: [面试题, aiei::4.11]
---
## Q
**Static RAG vs agentic RAG**｜面试题 · 必会

static RAG 和 agentic RAG 的核心区别是什么？什么时候值得上 agentic？

## A
**一句话：** static RAG 是固定管线：每个 query 都 retrieve 再 generate，检索不好也照样生成。agentic RAG 把检索当成模型可以推理的**工具**：自己决定查不查、查哪里、怎么查，并检查结果、失败时纠正。

```mermaid
flowchart TD
  Q[query] --> D{要检索吗}
  D -->|否| G[直接回答]
  D -->|是| S[选来源]
  S --> R[检索]
  R --> E{证据够吗}
  E -->|不够| W[改写或换源]
  W --> S
  E -->|够| G
```

**agency 体现在三个决定上：**
- **是否检索：** 概念性问题不用查，私有或最新的要查。
- **去哪查：** 向量库、结构化数据库、外部 API，按意图路由，而不是每个都查。
- **怎么查：** 改写、拆成子问题、混用 dense / sparse / 过滤，每次重试都基于对上次失败的诊断。

再加上第四个决定「何时停」，循环才完整。

| | Static | Agentic |
|---|---|---|
| 延迟和成本 | 低且稳定 | 高且波动 |
| 可预测、好评测 | 好 | 差 |
| 适合 | query 类型单一、单一数据源 | query 含糊、多意图、多来源 |

**Staff 层：**
- 默认从 static 起步，用日志里的失败类型来证明需要 agentic：如果大部分失败是「检索到了但排序不对」，加 re-ranker 比加 agent 更对症。
- 生产里很少全量走 agentic：用 router 把简单 query 留在 static 管线，只有复杂 query 才进入循环，这样平均成本才压得住。
- 评测要看轨迹：每个 query 的步数分布、使用了哪些来源，不能只看最终答对率。
