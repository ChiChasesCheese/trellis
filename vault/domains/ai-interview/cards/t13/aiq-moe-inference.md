---
id: aiq-moe-inference
node: t13.continuous-batching
type: qa
step: 3
tags: [讲解]
---
## Q
**MoE 推理 · 为什么活跃参数少还是不省显存**｜讲解 · 加分

Mixture-of-Experts（MoE，每层有多个 expert 子网络，每个 token 只路由到其中几个）模型每个 token 只激活一小部分参数。部署它为什么仍然难？decode 的带宽账怎么算？

## A
**一句话：** 单个 token 只用 top-k 个 expert，但所有 expert 都要常驻显存；batch 里的不同 token 又会选到不同 expert，batch 一大几乎每个 expert 都被读到。所以显存按总参数算，decode 读取量在 batch 大时也接近总参数。

**一步里被读到的 expert 比例**（E 个 expert，每个 token 选 k 个，batch 为 B，假设均匀路由）= 1 − (1 − k/E)^B：

| 模型形态 | B = 1 | B = 16 | B = 64 |
|---|---|---|---|
| E = 256, k = 8（V3 类） | 3% | 40% | 87% |
| E = 8, k = 2（Mixtral 类） | 25% | 约 100% | 约 100% |

DeepSeek-V3 总参数 671B、每 token 激活 37B：batch 为 1 时 decode 只读约 37B 权重（按 FP8 约 37 GB），batch 64 时要读近九成的 expert。

```mermaid
flowchart TD
  A[token] --> B[router 选 top-k]
  B --> C[all-to-all 发出]
  C --> D[expert 计算]
  D --> E[all-to-all 收回]
  E --> F[合并输出]
```

**部署要处理的三件事：**
- Expert parallelism：把 expert 分到不同 GPU，token 要走两次 all-to-all（发过去、收回来），跨节点时通信可能比计算还大。
- 负载不均：热门 expert 排队、冷门空闲。办法是复制热门 expert、按负载重新摆放，训练时也会加均衡损失。
- Expert offloading：冷 expert 放 CPU，用时再调入，省显存但延迟变大，除非能预取。

**Staff 层：**
- MoE 对单条请求（batch 小）的 decode 最划算，因为读得少；高并发下它的优势缩小，同时 all-to-all 成为瓶颈，所以大规模 MoE 服务常配 prefill/decode 分离加大 expert parallelism。
- 估成本别用激活参数：显存和卡数看总参数，单步算力看激活参数，带宽看 batch 决定的被读 expert 数。
