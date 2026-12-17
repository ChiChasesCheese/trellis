---
id: aiq-gradient-descent
node: t06.gradient-descent-sgd-momentum
type: qa
step: 1
tags: [面试题, aiei::6.12]
---
## Q
**Gradient descent · SGD 与 mini-batch**｜面试题 · 必会

Gradient descent 怎么工作？SGD 和 mini-batch SGD 是什么？学习率设太大或太小会怎样？

## A
**一句话：** Gradient 指向 loss 上升最快的方向，所以参数每步**沿负 gradient 走一小步**：`θ ← θ − η·∇L(θ)`，η 是 learning rate（步长）。

```mermaid
flowchart TD
  A[取一个 batch] --> B[forward 算 loss]
  B --> C[backward 算梯度]
  C --> D[θ 减 η 乘梯度]
  D --> A
```

**一维例子：** L(θ) = (θ − 3)²，最优在 θ = 3，gradient = 2(θ − 3)。从 θ = 0 出发，η = 0.1：

| 步 | θ | gradient |
|---|---|---|
| 0 | 0 | −6 |
| 1 | 0.6 | −4.8 |
| 2 | 1.08 | −3.84 |
| 3 | 1.464 | … |

每步离最优缩小为原来的 0.8 倍，稳定收敛。**η = 1.1 时：** 第 1 步 θ = 6.6，第 2 步 −1.32，第 3 步 8.18，每步误差乘 −1.2，来回越跳越远，发散。η 太小则收敛极慢。

**三种取样方式：**

| 方式 | 每步用的数据 | 特点 |
|---|---|---|
| Batch GD | 全部数据 | 精确但每步太贵 |
| SGD | 一个样本 | 极快但噪声大 |
| Mini-batch | B 个样本 | 折中，LLM 全用它 |

**Staff 层：**
- Mini-batch gradient 是全数据 gradient 的无偏估计，方差约按 1/B 缩小。B 翻 4 倍，噪声的标准差减半。
- LLM 的 batch 用 token 数衡量，常见是几百万 token 一步。显存放不下就用 **gradient accumulation**：连续跑 k 个 micro-batch 累加 gradient 再更新一次，等效 batch 放大 k 倍（每个 micro-batch 的 loss 要除以 k）。
- 小 batch 的噪声有一定正则作用，但 LLM 预训练的瓶颈是吞吐，所以尽量用大 batch，直到超过 critical batch size（再大就不能再减少所需步数的 batch 临界值）。
- Loss 曲线的噪声大小也是诊断量：batch 加倍后曲线抖动应明显变小，没有变化说明数据或实现有问题。
