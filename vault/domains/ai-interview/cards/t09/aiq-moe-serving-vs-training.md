---
id: aiq-moe-serving-vs-training
node: t09.moe-vs-dense
type: qa
step: 1
tags: [面试题, aiei::9.28]
---
## Q
**MoE 推理 · 与训练有什么不同**｜面试题 · 必会

MoE 推理和训练有什么不同？为什么在线服务反而是 MoE 的难处？

## A
**一句话：** 训练 batch 大，每个 expert 都分到足够多的 token，算力利用率高；decode 时一次只有几十到几百个 token，decode 本来就是**读权重的带宽受限**，而 MoE 要读的 expert 比 dense 多得多，激活参数少的优势在小 batch 下被抵消。

**关键算账（假设：路由均匀，H100 BF16 峰值 989 TFLOPS，显存带宽 3.35 TB/s）：**
一批 B 个 token 读到的 expert 数 ≈ E × (1 − (1 − k/E)^B)：Mixtral（E=8，k=2）B=8 已读 7.2 个；256 选 8 的 B=64 读约 222 个。

每个 expert 一步里分到的 token 数 n = B×k/E，它的矩阵乘每读 1 字节权重只做约 n 次浮点运算；H100 的算力/带宽比约 295 FLOP/B，所以 n 要到约 300 才算力受限。

| 场景 | 每 expert 的 n | 状态 |
|---|---|---|
| 训练，全局 400 万 token | 约 12.5 万 | 算力受限 |
| decode，B=64，256 选 8 | 约 2 | 读权重受限 |
| 凑到 n≈300 | B 约 9,400 | 才吃满算力 |

- **时间下界：** Mixtral BF16（假设 2 张 H100，合计带宽约 6.7 TB/s）：B=1 读 2 个 expert 约 25.7 GB，每步约 3.8 ms；B≥16 几乎读全部 93.4 GB，每步约 14 ms。每步多服务了 B 个 token，吞吐仍升，但单 token 延迟没有享受到「只激活 12.9B」。
- **prefill 是算力受限的：** token 多，MoE 的 FLOPs 优势成立。
- **所以 MoE 服务要大 batch**，这也是大型 MoE 推理常用大规模 expert 并行加大批量的原因。

**其他差异：**
- 推理没有 capacity 的容忍度：丢 token 会直接降低输出质量，所以推理用 dropless 或大 cf。
- 小 batch 下路由不均衡，热点 expert 所在卡成为长尾延迟（p99）的来源。
- KV cache 只和 attention 有关，MoE 不会让它变小。

**Staff 层：**
- 在一台装不下全部 expert 的机器上，把 expert offload 到 CPU 只有在 B 很小时才可行（按需拉取少数几个）；batch 一大，几乎所有 expert 都要拉，PCIe 带宽先撑不住。
- 预测路由做预取（speculative expert loading）、按 expert 重要性做差异化量化、剪掉很少被用的 expert，是常见的部署优化，但都要在自己的流量上评估质量损失。
