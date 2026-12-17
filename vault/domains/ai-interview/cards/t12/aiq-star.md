---
id: aiq-star
node: t12.rejection-sampling-star
type: qa
step: 2
tags: [面试题, aiei::12.17]
---
## Q
**STaR · 与现代推理训练的关系**｜面试题 · 追问

STaR（Self-Taught Reasoner）是什么？rationalization 这一步为什么关键？它和现在的推理训练是什么关系？

## A
**一句话：** STaR 是 rejection sampling 加一个补丁：答对的题直接收集它的推理（rationale）；答错的题把正确答案作为提示给模型，让它反推出一条通向这个答案的推理，叫 rationalization，也收进训练集。然后 SFT，循环。

```mermaid
flowchart TD
  A[生成 rationale 与答案] --> B{答案对?}
  B -->|是| D[收进训练集]
  B -->|否| C[带提示反推理由]
  C --> D
  D --> E[SFT 微调]
  E --> A
```

**为什么关键：** 没有它，模型只从自己已经会做的题里学，难题永远没有数据。有了它，答错的题也能产出可训练的推理。原论文在小模型上（GPT-J 6B）用少量示例启动，在算术和 CommonsenseQA 上做了验证。

| | STaR | RLVR |
|---|---|---|
| 数据 | 自己生成并按对错过滤 | 自己生成，按奖励加权 |
| 优化 | SFT | RL（policy gradient） |
| 负样本 | 丢弃（用提示改写） | 直接惩罚 |

**Staff 层：**
- STaR 是 expert iteration 一类方法的前身，思想上是现代 RLVR 的祖先：模型用自己的输出、按正确性过滤来训练。区别是 RL 能利用部分得分，优化整个输出分布，而 SFT 只是在模仿被留下的样本。
- rationalization 的风险：理由是看过答案之后编出来的，可能逻辑上并不真的导出答案，也就是事后合理化。它会训练出「看起来像推理」的文本，这和 unfaithful CoT 是同一个风险。
- 在有 verifier 的领域，现在的默认做法是直接 RL；STaR 式方法在没有好的 RL 基础设施、或数据量小的场景里仍然有用。
