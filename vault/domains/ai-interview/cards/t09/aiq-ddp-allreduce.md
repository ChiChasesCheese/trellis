---
id: aiq-ddp-allreduce
node: t09.ddp-fsdp-zero
type: qa
step: 1
tags: [面试题, aiei::9.20]
---
## Q
**DDP · 流程与 all-reduce**｜面试题 · 必会

DDP（Distributed Data Parallel）怎么工作？它依赖的 all-reduce 是什么？

## A
**一句话：** 每张卡放一份完整模型、吃不同的数据，各自算梯度；backward 时用 all-reduce 把所有卡的梯度求平均，人人拿到同一份，再各自做相同的更新，所以各份模型始终一致。

1. 启动时把 rank 0 的权重广播给所有 rank。
2. 每步每个 rank 取不同的 micro-batch，forward、backward 得到本地梯度。
3. 梯度做 all-reduce（求和后除以 rank 数）。
4. 每个 rank 用同一份梯度、同一个 optimizer 状态，做出完全相同的更新。

四卡例子：四个本地梯度 g₀…g₃ → all-reduce → 每卡都得到 (g₀+g₁+g₂+g₃)/4。

```mermaid
flowchart TD
  A[backward 开始] --> B[后面的层先出梯度]
  B --> C[梯度桶装满]
  C --> D[异步 reduce 该桶]
  B --> E[继续算前面层的梯度]
  D --> F[全部桶完成]
  E --> F
  F --> G[各卡更新参数]
```

- **梯度分桶（bucketing）：** 不等 backward 全部结束，梯度按到达顺序装进桶（PyTorch 默认 25 MB），桶满就立刻异步 all-reduce，通信与前面层的计算重叠。
- **限制：** 每卡都存完整的权重、梯度、optimizer 状态，16 字节/参数全部重复，所以 DDP 的瓶颈是显存，不是算力。

**Staff 层：**
- 通信量：7B 的 BF16 梯度每步每卡发送约 2×14 GB（8 卡约 24.5 GB）；每卡计算时间要比这个通信时间长，才能隐藏通信。加大每卡 micro-batch 或 gradient accumulation 都能让「计算/通信」比上升。
- 梯度累加时前 K−1 个 micro-batch 要跳过同步（`no_sync`），否则通信乘 K。
- 常见故障：各 rank 的 loss 不同没关系（数据不同），但**权重**不同就是 bug，多半是某个 rank 的参数没参与 backward（`find_unused_parameters`）或不同 rank 的控制流不一致，导致 all-reduce 挂起。
