---
id: aiq-backprop
node: t06.gradient-descent-sgd-momentum
type: qa
step: 2
tags: [讲解]
---
## Q
**Backpropagation · gradient 是怎么算出来的**｜讲解 · 必会

几十亿个参数的 gradient 是怎么算出来的？反向传播的成本和显存开销各是多少？

## A
**一句话：** Backpropagation 用链式法则，从 loss 出发**逆着 forward 的方向**逐层往回乘，每一层只需要本层的局部导数加上 forward 时保存的中间值，一遍就能得到所有参数的 gradient。

```mermaid
flowchart TD
  A[x] --> B[h = relu 的 w1·x]
  B --> C[y = w2·h]
  C --> D[L = y 减 t 的平方]
  D -.反向.-> C
  C -.反向.-> B
  B -.反向.-> A
```

**数字例子：** x = 1，w₁ = 2，w₂ = 3，目标 t = 1。
- Forward：h = relu(2×1) = 2，y = 3×2 = 6，L = (6 − 1)² = 25
- Backward，逐步往回：∂L/∂y = 2(y − t) = 10
- ∂L/∂w₂ = ∂L/∂y × h = 10 × 2 = **20**
- ∂L/∂h = ∂L/∂y × w₂ = 10 × 3 = 30
- relu 在 h > 0 处导数为 1，所以 ∂L/∂w₁ = 30 × x = **30**
- η = 0.01：w₂ 变为 3 − 0.2 = 2.8，w₁ 变为 2 − 0.3 = 1.7

**成本：** backward 的计算量约为 forward 的 2 倍（每个权重既要算对输入的 gradient，又要算对权重的 gradient），所以一步训练约 3 倍 forward，这就解释了 6ND = 2ND + 4ND 的 6。

**Staff 层：**
- **显存：** backward 要用 forward 的中间激活，所以激活要一直存到 backward 用完。序列越长、batch 越大，激活显存越大。
- 省显存的常用办法是 activation checkpointing：只存部分层的激活，backward 时重算其余部分，用多算换显存。
- 链式法则的连乘也会让 gradient 消失或爆炸：每层局部导数小于 1 时越乘越小，大于 1 时越乘越大。
- 自动求导框架（PyTorch autograd）记录的是 forward 的计算图，调用 loss.backward() 就是按这张图逆向走一遍。
