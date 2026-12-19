---
id: aie-memory-four-kinds-scoring
node: t04.agent-state-memory-session-state-external-store
type: qa
step: 3
tags: [面试题]
---
## Q
**Agent memory · 四类记忆与检索打分**｜讲解 · 必会

agent 的记忆可以分哪几类？从外部 store 里取记忆时，按什么给条目排序？

## A
**一句话：** 记忆分四类：working、episodic、semantic、procedural。取回时不能只看相似度，还要看新近度和重要度。

| 类型 | 存什么 | 例子 |
|---|---|---|
| Working | 当前任务的上下文 | 这一轮的 tool 输出和计划 |
| Episodic | 发生过的事，带时间 | 「3 月 1 日用户退了一单」 |
| Semantic | 提炼出的稳定事实 | 「用户住在奥斯汀」 |
| Procedural | 怎么做一件事 | 项目说明文件、skill 文件 |

Procedural memory 是写好的做法：团队的约定、一个任务的步骤，存成文件，需要时才读进 context。它和前三类的区别是它存的是「怎么做」，不是「发生了什么」，而且通常由人维护，不由模型自动写。

**检索打分三项。** Park 等人的 Generative Agents（2023）这样排序：
- **Relevance：** 记忆的 embedding 和当前查询的 embedding 的 cosine similarity。
- **Recency：** 距上次被取出的小时数的指数衰减，衰减系数 0.995。
- **Importance：** 创建这条记忆时让模型按 1 到 10 打分，1 是刷牙这类琐事，10 是分手这类大事。

三项各自归一化到 [0, 1]（min-max），加权求和，论文里权重全设为 1，取分最高、放得进 context 的那几条。

**Recency 衰减算一遍：** 0.995 的 24 次方 ≈ 0.887，一天后剩 89%；168 次方 ≈ 0.431，一周后剩 43%；720 次方 ≈ 0.027，30 天后只剩 3%。

**Staff 层：**
- 只按相似度会把很久以前、很琐碎但碰巧相近的记忆顶上来；加上 importance，「用户对花生过敏」不会因为久没被提起而排到后面。
- Importance 在写入时由模型打一次分，不随时间重算；打分 prompt 要固定，否则同一条事实不同时间分数不同。
- 论文是模拟小镇里的 agent，权重全为 1 是它的取值；产品里要用评测集调权重，不要照抄。

<details class="pt" markdown="1"><summary>追问</summary>

- **recency 为什么用「上次被取出」而不是「创建时间」？** 常被用到的记忆保持新鲜，不会因为创建得早而沉下去。
- **importance 打分有什么风险？** 模型会给自己觉得戏剧性的事高分，不一定是对用户重要的事；用评测集校准。

</details>
