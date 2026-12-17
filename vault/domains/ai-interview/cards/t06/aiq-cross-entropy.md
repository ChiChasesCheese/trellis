---
id: aiq-cross-entropy
node: t06.cross-entropy-perplexity
type: qa
step: 1
tags: [面试题, aiei::6.9]
---
## Q
**Cross-entropy · next-token loss 走一遍**｜面试题 · 必会

用一个具体例子讲 next-token 预测的 cross-entropy loss：从 logits 到 loss，再到 gradient。

## A
**一句话：** 模型对词表给出 logits，softmax 把它变成概率，loss = **−ln（正确 token 的概率）**。概率越接近 1，loss 越接近 0；概率越小，loss 越大。

```mermaid
flowchart TD
  A[logits] --> B[softmax 得概率]
  B --> C[取正确 token 的概率 p]
  C --> D[loss = −ln p]
  D --> E[gradient 概率减标签]
```

**例子：** “the cat sat on the ___”，5 个候选 {mat, floor, chair, dog, table}，正确答案 mat。
- Logits：[3.2, 1.1, 0.4, −0.5, 0.9]
- Softmax（每个数取 eˣ 再除以总和）：[0.764, 0.094, 0.046, 0.019, 0.077]，总和 1
- Loss = −ln 0.764 ≈ **0.269**
- 如果 mat 的概率是 0.95，loss = 0.051；是 0.01，loss = 4.61

**Gradient：** loss 对每个 logit 的偏导数 = 预测概率 − 标签（正确位置标签是 1，其余 0）。
- mat：0.764 − 1 = **−0.236**（梯度下降会提高它的 logit）
- floor：+0.094，chair：+0.046，dog：+0.019，table：+0.077（降低它们的 logit）

形式这么干净，是 softmax 和 −ln 配在一起的结果。每个 logit 收到的“推力”正比于它错了多少。

**整体 loss：** 对一个 batch 里所有位置的这个值取平均。

**Staff 层：**
- **初始 loss 是自检：** 随机初始化时模型约等于均匀分布，loss ≈ ln V。V = 128,000 时 ln V ≈ 11.76，V = 32,000 时 10.37。第一步 loss 离它很远，说明初始化或数据管线有 bug。
- 数值稳定：不会先算 softmax 再取对数，而是用 log-sum-exp，`loss = logsumexp(z) − z_正确`，避免 eˣ 溢出。
- 单位：用 ln 算的单位是 nat，用 log₂ 是 bit，两者差 ln2 = 0.693 倍。看论文和日志先确认底数。
- Label smoothing 把正确位置的目标从 1 改成略小于 1，会让 gradient 在“已经很对”时不归零。LLM 预训练一般不用。
