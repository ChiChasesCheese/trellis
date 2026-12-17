---
id: aiq-primer-app-vocab
node: t01.genai-genai-landscape
type: qa
step: 5
tags: [讲解]
---
## Q
**应用层词汇 · prompt、RAG、agent**｜讲解 · 必会

做 LLM 应用最常听到的词：system prompt、few-shot、CoT、RAG、embedding 检索、reranker、agent、tool calling、hallucination、LLM-as-a-judge，各是什么、解决什么问题？

## A
**一句话：** 模型本身只会根据输入往下写；应用层的工作是决定每次调用往 context window 里放什么，以及拿模型的输出去做什么。

| 词 | 是什么 | 解决什么 |
|---|---|---|
| system prompt | 每次请求都带在最前面的说明：角色、规则、格式 | 让行为稳定 |
| zero-shot / few-shot | 不给例子 / 在 prompt 里给几个输入输出的例子 | 让模型照例子的格式和标准做 |
| CoT（chain-of-thought） | 让模型先写出推理步骤再给答案 | 多步问题的正确率 |
| hallucination | 模型一本正经地编出不存在的事实 | 要靠检索、引用和评测来压 |
| RAG（retrieval-augmented generation） | 先从自己的文档库检索相关片段，放进 prompt，再让模型回答 | 私有知识、最新知识、可引用 |
| embedding 检索 | 用 embedding 模型把文本变成向量，按向量相似度找语义相近的片段 | 换了说法也能找到 |
| BM25 | 传统的关键词检索 | 型号、人名这类精确词 |
| reranker | 对召回的几十个候选逐个精细打分、重新排序 | 让排在前面的更准 |
| tool calling | 模型输出「调用哪个函数、参数是什么」，程序执行后把结果送回给模型 | 查数据、执行动作 |
| agent | 模型在循环里自己决定下一步，直到任务完成 | 多步任务 |
| LLM-as-a-judge | 用一个模型按评分标准给另一个模型的输出打分 | 开放式回答的大规模评测 |

```mermaid
flowchart TD
  A[任务] --> B[模型决定下一步]
  B -->|调用工具| C[程序执行工具]
  C --> D[结果放回 context]
  D --> B
  B -->|完成| E[输出答案]
```

**Staff 层：**
- 这些手段不互斥：生产系统常见的组合是 system prompt + RAG + 少量工具，再用一套评测集守住质量。先把 prompt 和 RAG 做到位，格式或行为还是稳定不下来，才考虑微调。
- 每多一层（检索、工具、多步循环），就多一份延迟、成本和失败方式：检索不到、工具报错、循环停不下来。每一层都要单独度量，出问题才知道是哪一层。
