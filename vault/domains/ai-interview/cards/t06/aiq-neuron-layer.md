---
id: aiq-neuron-layer
node: t06.activation-functions-llm
type: qa
step: 1
tags: [讲解]
---
## Q
**Neuron 与 layer · 一层网络到底算什么**｜讲解 · 必会

神经网络里的 neuron、layer、参数分别是什么？一层的计算能不能用一个具体数字走一遍？

## A
**一句话：** 一个 neuron 只做三件事：把输入按权重加权求和，加上 bias，再过一个 activation function。一层 layer 就是很多个 neuron 并排，吃同一份输入；整层写成一次矩阵乘法加一次逐元素的 activation：`h = act(W·x + b)`。**W 和 b 就是要学的参数。**

```mermaid
flowchart TD
  A[输入 x] --> B[加权求和 w·x]
  B --> C[加 bias b]
  C --> D[过 activation]
  D --> E[输出 h]
```

**数字走一遍：** 输入 x = [1, 2]，权重 w = [0.5, −1]，bias b = 0.5。
- 加权和：0.5×1 + (−1)×2 = −1.5，加 bias 得 z = −1.0
- 过 ReLU（负数变 0，正数不变）：h = 0
- 过 sigmoid（把任何数压进 0 到 1）：h ≈ 0.269

**参数量怎么数：** 输入 n 维、输出 m 维的一层有 `m×n + m` 个参数。n = m = 4096 时是 4096² + 4096 ≈ 16.8M。

**为什么需要多个 neuron 并排：** 每个 neuron 的权重不同，关注输入的不同组合，相当于每个 neuron 学一个“特征”。层与层叠起来，后面的层拿前面的特征再组合。

**Staff 层：**
- 算力口径：一层对单个输入的乘加次数 = 参数里的权重个数，一次乘加算 2 FLOPs，所以一个 token 过这一层约 `2×m×n` FLOPs；整个模型 forward 约 `2×参数量` FLOPs/token，这是训练算力估算 6ND（N 参数，D 个训练 token）里 2ND 的来源。
- 实际模型里几乎所有参数都在这种“大矩阵乘”里，所以 GPU 利用率看的就是矩阵乘跑得多满。
