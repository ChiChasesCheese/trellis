---
id: aiq-role-overlap
node: t01.ml-engineer-ai-engineer
type: qa
step: 2
tags: [面试题, aiei::1.5]
---
## Q
**角色重叠 · lifecycle 上的分工**｜面试题 · 追问

在 LLM lifecycle 里，ML Engineer 和 AI Engineer 在哪些环节重叠，在哪些环节分开？

## A
**一句话：** 两头分开，中间重叠。**evaluation** 和 **deployment** 两边都要深度参与；pretraining 和架构设计属于 ML Engineer 与研究，prompt、检索、agent 编排属于 AI Engineer；fine-tuning 在中间，两边合作。

| 环节 | 谁主导 | 另一方做什么 |
|---|---|---|
| Pretraining | ML | 提需求：语言、领域 |
| Fine-tuning | 合作 | ML 跑训练；AI 定评测标准、整理数据 |
| Evaluation | 都是 | ML 看 loss 与 benchmark（固定题库上的标准测试）；AI 看端到端行为 |
| Deployment | 都是 | ML 管服务效率；AI 管应用怎么用 |
| Prompt 与检索 | AI | ML 提供模型行为反馈 |

**为什么 evaluation 是共同问题：** 同一个模型，ML 关心它在 benchmark 上有没有退步，AI 关心它在真实任务里有没有出错、用户满不满意。两层都要有，缺一层就会出现「benchmark 变好了，产品变差了」。

**Staff 层：**
- 分工的关键接口是**评测集**：由使用方（AI Engineer）定义「什么算好」并持有测试集，训练方（ML Engineer）按它迭代。谁都不拥有评测集，是协作失败最常见的原因。
- Fine-tuning 前先问两件事：prompt 和检索是否已经榨干？评测集能否区分好坏？两项都不满足就训练，通常只会得到一个没法验证的新模型。
- 小团队里一个人做两边的事，面试时要说明你在这条线上的哪一段做过决策，而不是说「全栈」。
