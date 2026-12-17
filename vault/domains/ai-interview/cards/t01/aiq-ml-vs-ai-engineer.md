---
id: aiq-ml-vs-ai-engineer
node: t01.ml-engineer-ai-engineer
type: qa
step: 1
tags: [面试题, aiei::1.4]
---
## Q
**ML Engineer vs AI Engineer · 区别**｜面试题 · 必会

ML Engineer 和 AI Engineer 有什么区别？面试会怎么考两者？

## A
**一句话：** ML Engineer 是 **building models**（训练、优化模型本身），AI Engineer 是 **building with models**（把现成模型做成可靠的产品）。边界模糊，但面试考的东西很不同。

| 维度 | ML Engineer | AI Engineer |
|---|---|---|
| 主要对象 | 权重、训练管线 | prompt、检索、工具、评测 |
| 典型工作 | 分布式训练、推理优化 | RAG、agent、guardrail |
| 好坏看什么 | loss、吞吐、GPU 利用率 | 端到端任务成功率、成本、延迟 |
| 面试重点 | 损失函数、并行、数据管线 | system design、eval 设计、故障处理 |

RAG 是先检索资料再让模型据此回答；agent 是让模型调用工具、分多步完成任务；guardrail 是拦截不安全输入输出的规则或模型。

**为什么 AI Engineer 这个岗位出现：** 模型一次 API 调用就能拿到，难点从「训练出模型」移到「围绕它搭可靠系统」：怎么写 prompt、怎么检索准确信息、怎么调工具、怎么评估、怎么保证安全、怎么在真实流量下控制延迟和成本。

**Staff 层：**
- 面试里别把「调 API」当成全部。区分度来自判断：为什么选这个模型、怎么发现它在生产里变差、哪里用规则代替模型。
- 两者的面试题常交叉：AI Engineer 也会被问推理为什么慢（要懂 KV cache，即缓存已算过的 attention 中间结果以免重算，以及 batching，即把多个请求合在一起算）、ML Engineer 也会被问怎么评估。看 JD 里的动词（train、optimize、serve vs build、evaluate、integrate）判断偏哪边。
- 岗位名不统一（Applied Scientist、LLM Engineer、Member of Technical Staff 都可能是同一类工作），以工作内容而非头衔准备。

<details class="pt" markdown="1"><summary>追问</summary>

- **想从后端工程师转 AI Engineer，哪些能力直接可迁移？** 系统设计、API 与可靠性、可观测性、成本控制；要补的是评测方法和模型行为的直觉。

</details>
