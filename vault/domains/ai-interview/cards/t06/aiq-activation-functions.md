---
id: aiq-activation-functions
node: t06.activation-functions-llm
type: qa
step: 2
tags: [面试题, aiei::6.1]
---
## Q
**Activation functions · 为什么要非线性**｜面试题 · 必会

Activation function 的作用是什么？ReLU、GELU、SiLU 各自的特点是什么？现代 LLM 用哪些？

## A
**一句话：** 没有 activation，叠多少层都等于一层：两层线性 `W₂(W₁x) = (W₂W₁)x`，标量例子就是先乘 2 再乘 3 等于乘 6。Activation 提供**非线性**，网络才能拟合弯曲的函数。LLM 的 FFN 里主流是 SiLU 或 GELU，且多数配成 gated 形式（SwiGLU（SiLU 加门控乘积）、GeGLU）。

**先补两个词：** loss 是衡量模型预测错得多严重的一个数，训练就是把它变小。gradient 是 loss 对某个参数的偏导数，即这个参数增大一点点，loss 变多少；训练按它更新参数。

| 函数 | 公式 | 特点 |
|---|---|---|
| Sigmoid | 1/(1+e⁻ˣ) | 范围 0 到 1，导数最大 0.25 |
| ReLU | max(0, x) | 正区间导数 1，负区间 0 |
| GELU | x·Φ(x) | 平滑，Φ 是标准正态的累积分布 |
| SiLU | x·σ(x) | 平滑，σ 是 sigmoid |

**为什么 sigmoid 不适合深层：** gradient 从输出往输入反传，每过一层乘一次该层 activation 的导数。导数最大 0.25，10 层后至多 0.25¹⁰ ≈ 1e-6，前面的层几乎收不到信号，这叫 vanishing gradient。

**ReLU 的坑：** 某个 neuron 的输入长期为负，输出和 gradient 都是 0，参数不再更新，叫 dying ReLU。

**数字对比：**

| x | ReLU | GELU | SiLU |
|---|---|---|---|
| 1 | 1 | 0.841 | 0.731 |
| −1 | 0 | −0.159 | −0.269 |
| −3 | 0 | −0.004 | −0.142 |

GELU、SiLU 在负区间有小的非零输出和 gradient，在 0 附近平滑。

**Staff 层：**
- FFN（transformer 每层里对每个 token 独立做的两层 MLP，hidden 宽度通常是 d 的 4 倍）现在多用 gated 版本：`SiLU(x·W₁) ⊙ (x·W₃)` 再乘 W₂（SwiGLU），⊙ 是逐元素乘，多出的一个矩阵让 hidden 宽度从 4d 降到约 8d/3，保持参数量约 8d² 不变。Llama 系列用 SwiGLU，Gemma 1 和 2 用 GELU 版的 GeGLU。
- GELU 与 SiLU 的曲线很接近，实践中选择主要跟随所在架构的惯例，两者的差别通常不值得单独做实验。
- 低精度训练里要留意 activation 的数值范围：softmax 的指数运算常放在 FP32 里算，防止溢出。
- Sigmoid 仍有用武之地：做 gate（输出 0 到 1 决定放行多少），不做 hidden 层 activation。
