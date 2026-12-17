---
id: aiq-transformer-vs-rnn-cnn
node: t07.transformer-rnn-cnn-transformer-advantages
type: qa
step: 1
tags: [面试题, aiei::7.1]
---
## Q
**Transformer · 相对 RNN 和 CNN 的优势**｜面试题 · 必会

RNN（循环网络）和 CNN（卷积网络）都能处理序列，为什么语言模型最后都换成了 Transformer？

## A
**一句话：** RNN 必须一个 token 接一个 token 地算，早期信息要穿过中间所有状态才到得了后面；CNN 一层只看一个小窗口。Transformer 让每个 token 在**一层里直接看到所有 token**，而且整句话可以一次并行算完。

```mermaid
flowchart TD
  A[token 1] --> B[token 2]
  B --> C[token 3]
  C --> D[token 4]
  A -. attention 直连 .-> D
```

实线是 RNN 的传递路径：token 1 的信息要走 3 步才到 token 4，每步都被压进同一个固定大小的状态。虚线是 attention：一步直达。

| 维度 | RNN | CNN | Transformer |
|---|---|---|---|
| 训练并行 | 不能，h_t 依赖 h_(t−1) | 能 | 能 |
| 两 token 的路径 | n 步 | 约 n/k 层（窗口 k） | 1 层 |
| 梯度 | 沿时间连乘 | 沿层数 | 任意两位置直连 |
| 生成时每步 | 状态固定，很便宜 | 需要重算窗口 | 要读整个 KV cache |

**梯度连乘是什么：** RNN 反向传播要把每个时间步的导数乘起来。每步乘 0.9，100 步后只剩 0.9¹⁰⁰ ≈ 2.7×10⁻⁵，远处 token 几乎收不到学习信号（vanishing gradient）。Attention 里任意两个位置之间只隔一次加权，没有这条长链。

**Staff 层：**
- 真正决定胜负的是**训练并行度**，不是单纯的准确率。teacher forcing（训练时每个位置都用真实的前文预测下一个 token）下，Transformer 一次前向就得到 n 个位置的 loss，GPU 吃得满；RNN 要走 n 个串行步，加卡也快不了。数据和算力能堆到万亿 token，靠的是这一点。
- 「RNN 有梯度消失」不是全部：LSTM/GRU 用门控缓解了它，早期 seq2seq 照样做得不错。更根本的是固定大小的状态要把全部历史压进去，信息必然丢；Transformer 把每个 token 的 K、V 全留着，代价是显存随长度线性增长。
- 这个取舍在推理时反过来：RNN 每步常数成本、状态不增长，Transformer 的 decode 越长越贵。所以 Mamba、RWKV 一类模型想保留 RNN 的推理优势，同时改成能并行训练的形式。
- CNN 没有消失：音频和视觉的前端、短固定长度输入、边缘设备上，卷积仍然很划算。

<details class="pt" markdown="1"><summary>追问</summary>

- **CNN 靠堆层也能看到全局，为什么不行？** 感受野随层数线性长大（窗口 k，要 n/k 层才覆盖 n 个 token）；dilated conv 可降到对数层，但位置关系是固定模式，而 attention 的权重由内容动态决定。

</details>
