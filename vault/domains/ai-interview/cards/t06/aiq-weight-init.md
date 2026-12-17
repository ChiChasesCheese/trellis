---
id: aiq-weight-init
node: t06.weight-initialization
type: qa
step: 1
tags: [面试题, aiei::6.18]
---
## Q
**Weight initialization · 起点为什么重要**｜面试题 · 必会

权重初始化如何影响训练？Xavier、He 和 transformer 里的缩放初始化各是什么？

## A
**一句话：** 初始化要让**信号的幅度在层间保持不变**：太大，激活和 gradient 逐层放大直到 NaN；太小，逐层缩到 0，学不到东西；全 0，同层所有 neuron 完全对称，永远一样。

**数字例子：** 一层有 n = 1000 个输入，输入每维方差 1，权重独立、均值 0、方差 σ²。输出方差 = n·σ²。

| σ | 每层放大倍数 | 10 层后方差 |
|---|---|---|
| 0.1 | n·σ² = 10 | 约 1e10 |
| 0.01 | 0.1 | 约 1e-10 |
| 1/√n ≈ 0.032 | 1 | 约 1 |

（线性层、不带 activation）用随机矩阵模拟 10 层：σ = 0.1 得约 9.8e9，σ = 0.01 得约 9.8e-11，σ = 1/√n 得约 0.98，与推导一致。

**常见规则：**
- **Xavier/Glorot**：方差 2/(fan_in + fan_out)，同时兼顾 forward 和 backward 的幅度，配 sigmoid/tanh。fan_in 是输入数，fan_out 是输出数。
- **He**：方差 2/fan_in，配 ReLU。ReLU 把一半输入置 0，二阶矩减半，所以要把方差加倍补回来。用 σ² = 1/n 配 ReLU，10 层后方差会掉到约 2⁻¹⁰ ≈ 1e-3，模拟是 0.00098。
- **Transformer 缩放初始化**：所有权重用小的固定标准差（如 0.02），residual 分支的输出投影再除以 √(2L)，L 是层数。每个 block 往 residual 流里加两次（attention 和 FFN），共 2L 次，把每次的方差缩到 1/(2L)，累加后总方差保持不变。

**为什么全 0 不行：** 同一层所有 neuron 输入相同、权重相同，得到相同输出和相同 gradient，更新后依旧相同，等价于只有一个 neuron。要先“打破对称”。bias 初始化为 0 没问题，因为权重本身是随机的。

**Staff 层：**
- 看到第一步就 NaN 或 loss 远高于 ln V，先怀疑初始化（和数据）。
- 初始化只管第一步附近的幅度；训练开始后靠 normalization 和 residual 维持稳定，这就是 transformer 对初始化没那么挑剔的原因。
- 有的配方把 residual 分支末端的输出投影初始化为 0，使每个 block 一开始是恒等映射，深网络起步更稳。
