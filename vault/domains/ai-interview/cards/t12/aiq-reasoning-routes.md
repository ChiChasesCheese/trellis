---
id: aiq-reasoning-routes
node: t12.reasoning-model-llm
type: qa
step: 2
tags: [讲解]
---
## Q
**让 LLM 推理的三条路线**｜讲解 · 追问

让 LLM 做推理有哪几条路线？各自适合什么场景，CoT 为什么能提高能力上限？

## A
**一句话：** 三条路：prompt 通用模型（CoT、self-consistency、tree-of-thought）、专门训练的 reasoning model、neuro-symbolic（LLM 负责翻译，solver 负责求解）。通用推理现在主要走第二条，要形式化保证时走第三条。

| 路线 | 做法 | 弱点 |
|---|---|---|
| Prompt | 不改权重，靠提示 | 不稳，没学过何时回头 |
| 训练 | RL 加 verifier（自动判对错的程序） | 训练贵，推理慢 |
| 符号 | LLM 翻成形式语言，solver 求解 | 翻译错了 solver 会忠实地算出错答案 |

**CoT 的表达力：** 不带 CoT 时，固定深度的 transformer 一次前向能算的问题类受限（理论上落在常数深度的电路类 TC⁰）。多项式长度的 CoT 把能解的问题推到多项式时间可解的一类（P）。直觉就是：写出来的 token 是额外的串行计算。这是「能表达」，不保证「能学到」。

**各类推理的强弱（定性）：** 短链演绎和归纳（in-context learning）强；数学是 reasoning model 进步最大的领域，因为答案可自动验证；链条变长、需要全新抽象（ARC 一类）、答案有多种合理解释时变弱。

**Staff 层：**
- 数学和代码进步最快不是巧合：可验证奖励只在这些领域便宜。换到法律、医疗这类没有 verifier 的领域，进步慢得多。
- neuro-symbolic 的失败是静默的：翻译阶段错一个量词，后面全是「逻辑上有效」的错误结论。用的时候要对翻译结果做独立校验。
