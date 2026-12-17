---
id: aiq-loss-masking
node: t10.sft-objective-loss-masking
type: qa
step: 2
tags: [面试题, aiei::10.18]
---
## Q
**Loss masking · 为什么只算回答**｜面试题 · 必会

SFT 为什么常常只对回答 token 算 loss，不对 prompt 算？怎么实现？有没有例外？

## A
**一句话：** prompt 在推理时是用户给的，不是模型要生成的，学着复述它是浪费梯度；把 prompt 位置的 label 设成 ignore index（PyTorch 的 cross-entropy 里是 -100），这些位置就不贡献 loss。模型照样**看得见** prompt，因为 attention 不受影响，只是不为它的预测负责。

| 位置 | 输入给模型 | label | 算 loss |
|---|---|---|---|
| system 与 user 的 token | 是 | -100 | 否 |
| assistant 的 token | 是 | 真实 token | 是 |
| assistant 末尾的结束符 | 是 | 结束符 | 是 |

多轮对话：所有 user 轮都 mask，所有 assistant 轮都算。

**最常见的 bug：**
- 结束符（EOS 或 `<|im_end|>`）的 label 也被 mask，模型学不会何时停，推理时一直说下去。
- mask 边界错一位：把 assistant 的角色标签（如 `<|assistant|>`）算进 loss，或把回答第一个 token 漏掉。
- tokenizer 对"拼起来整体分词"和"分段分词再拼"结果不同，按字符位置算 mask 会错位。

**自检办法：** 取一条样本，把 label 不是 -100 的 token 解码出来，应该恰好是所有 assistant 回答加结束符。

**Staff 层：**
- 例外：当 prompt 很长、回答很短（分类、抽取）时，只算回答的梯度信号太少。有研究（Shi 等人，2024）发现这时给 prompt 一个小权重的 loss 能提升效果；数据多、回答长时差别不大。要不要这样做，用你自己的 eval 验证。
- 如果 prompt 里含模板固定的文字，算它的 loss 还会让模型过度记住模板；mask 掉也避免"记模板"。
- mask 之后一个 batch 里真正计 loss 的 token 数不同，归一化要按有效 token 数，而不是序列长度。
