---
id: aiq-reasoning-open-questions
node: t12.reasoning-or-pattern-matching
type: qa
step: 2
tags: [面试题, aiei::12.25]
---
## Q
**LLM 推理 · 开放问题**｜面试题 · 加分

LLM 推理领域还有哪些关键的开放问题？挑两个说说你会怎么做实验。

## A
**一句话：** 六个主要方向：faithfulness、泛化、效率、verification、工具整合、test-time scaling 的上限。

| 问题 | 核心矛盾 |
|---|---|
| Faithfulness | CoT 可读不等于可信 |
| 泛化 | 在数学上练出的推理能迁移到法律、科学吗 |
| 效率 | 同样准确率能不能用更少 token |
| Verification | PRM 要多准才能放心用于训练或监督 |
| 工具 | 思考中调用计算器、代码、搜索，怎么规划与恢复错误 |
| 上限 | 测试期算力继续翻倍，收益什么时候到顶 |

**Staff 层，两个实验设计：**
- **RL 到底提升了什么：** 在同一个 base model 上比较 RLVR 前后的 pass@k，k 取到上千。如果 RL 后的 pass@1 更高但大 k 时 base model 更高，说明 RL 主要在重新分配概率；如果大 k 也更高，说明能力真的扩展了。已有研究的结果有争议，所以这是个好题目。
- **推理能不能跨域迁移：** 只在数学上做 RLVR，再在没有 verifier 的任务（法律推理、科学问答）上测。要控制训练数据泄漏，并和「只做通用 SFT」的对照组比。
- **效率方向的目标：** 把准确率相同条件下的平均 thinking tokens 作为主要指标，同时要看最难那一档的准确率，防止只在简单题上省 token。
- 另一个开放方向是「潜在推理」：不把思考写成 token，而在连续向量里做。它可能更省，但会失去可读的 CoT，直接冲击 CoT 监控。
