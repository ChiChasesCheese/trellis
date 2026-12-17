---
id: aiq-compute-optimal-overtraining
node: t02.compute-optimal-overtraining
type: qa
step: 1
tags: [面试题, aiei::2.9]
---
## Q
**Compute-optimal 与 overtraining**｜面试题 · 必会

什么是 compute-optimal？为什么实际的开源模型（比如 Llama 3 8B）要训得远超过这个点？

## A
**一句话：** Compute-optimal 指给定**训练**算力，让 loss 最低的 N 与 D 配比（约 20 token/参数）。它不管推理。推理成本在模型生命周期里反复支付，所以要服务大量请求时，应该训**更小的模型更久**，用更多训练算力换更便宜的每次推理。

```mermaid
flowchart TD
  A[训练成本 一次] --> C[总成本]
  B[推理成本 持续累积] --> C
  C --> D{谁占大头}
  D -->|训练| E[接近 Chinchilla]
  D -->|推理| F[小模型 多训 token]
```

**数字：** Llama 3 8B 训练了约 15T token：15e12 ÷ 8e9 ≈ 1,875 token/参数，约是 Chinchilla 比例（20）的 94 倍。

**总成本怎么算：**

```
总算力 ≈ 6·N·D_train + 2·N·T_serve
```

推理每 token 约 2N（只有前向）。模型越小，T_serve 项越小。例如 8B 训 15T：训练 7.2e23 FLOPs；服务 100T token：2×8e9×1e14 = 1.6e24 FLOPs，服务成本已经是训练的两倍多。如果换成 70B，每个服务 token 的算力是 8.75 倍。

**Staff 层：**
- **代价是收益递减：** 超出最优点后，每多一个 token 带来的 loss 下降越来越小（Sardana 与 Frankle 的研究把推理量放进目标函数，算出的最优点就是更小的模型、更多的 token）。
- **什么时候不该 overtrain：** 一次性训练、不会大规模服务的模型，或高质量数据已用尽、只能靠重复数据的时候。
- **实际变量是 T_serve：** 先估算预期的总服务 token 数，再决定训多久，而不是照搬 20:1。
- **「吃同样算力的 MoE 小 active 模型」是另一条路：** 总参数大、每 token 算力小，推理便宜，代价是显存要装下全部专家。

<details class="pt" markdown="1"><summary>追问</summary>

- **Overtrain 的模型能微调更多吗？** 有。一项研究对比同一模型家族的不同训练 token 数，发现预训练越久，模型对参数改动（包括微调）越敏感，指令微调后的下游表现反而可能变差。另有研究发现训练 token 越多，训练后量化的损失越大。所以先在自己的微调和量化流程上实测，再决定训多久。

</details>
