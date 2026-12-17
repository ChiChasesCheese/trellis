---
id: aiq-universal-approximation
node: t06.universal-approximation-deep-networks
type: qa
step: 1
tags: [面试题, aiei::6.2]
---
## Q
**Deep networks · universal approximation 说了什么**｜面试题 · 必会

堆叠多层怎么得到 deep network？Universal approximation theorem 保证了什么，没保证什么？

## A
**一句话：** Deep network 是层函数的复合 `f(x) = fₗ(…f₂(f₁(x)))`，每层把上一层的表示变成新表示。Universal approximation 说：一个隐藏层加非线性 activation，神经元够多，就能在有界区域上把任何连续函数逼近到任意精度。**它只证明“存在”这样的网络，不说能不能训出来、要多少神经元、能不能泛化。**

**一个最小例子：XOR。** 单个线性 neuron 画一条直线，分不开 XOR。加一个隐藏层就行，两个 ReLU neuron 加一个输出：
- h₁ = ReLU(x₁+x₂)，h₂ = ReLU(x₁+x₂−1)，输出 y = h₁ − 2·h₂

| (x₁, x₂) | h₁ | h₂ | y |
|---|---|---|---|
| (0, 0) | 0 | 0 | 0 |
| (1, 0) | 1 | 0 | 1 |
| (0, 1) | 1 | 0 | 1 |
| (1, 1) | 2 | 1 | 0 |

四个点全部正确。非线性让网络把输入空间折叠，折完之后线性层就够用。

**为什么还要深：** 浅而宽的网络可能需要指数多的 neuron 才能表示某些函数，深而窄的网络用多得多的复用（前一层的特征被后一层反复组合）省下参数。LLM 因此是 32 到 128 层，而不是一层极宽。

**Staff 层：**
- 定理的盲区有三个：①**可学性**，SGD 不保证能找到那组权重；②**规模**，所需宽度可能大到不可用；③**泛化**，拟合训练集不等于在新数据上对。
- 深度的价值有理论支持（存在函数用深网络多项式规模、浅网络指数规模），但同样只是存在性结果。工程上深度靠 residual connection（层输出加上输入的跳连）和 normalization 才训得动。
- 面试里被问“既然一层就够，为什么不用一层”，答可学性和参数效率，不要答“深度更强”。
