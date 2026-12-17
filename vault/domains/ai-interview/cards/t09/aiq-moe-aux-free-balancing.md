---
id: aiq-moe-aux-free-balancing
node: t09.moe-load-balancing-expert-collapse
type: qa
step: 2
tags: [讲解]
---
## Q
**不用辅助 loss 的均衡 · shared expert 与 z-loss**｜讲解 · 加分

如果不想让负载均衡 loss 干扰语言建模目标，还有什么办法？shared expert 和细粒度 expert 是什么？

## A
**一句话：** 把「均衡」从 loss 挪到路由本身：给每个 expert 一个只用于选择的偏置，过载就调低、空闲就调高；不经过梯度，所以不干扰主目标。

**偏置式均衡（DeepSeek-V3 的 auxiliary-loss-free）：**

```
选择：  top-k( score_i + b_i )     # b_i 只影响选谁
权重：  用原始 score_i 做 gate      # 不影响加权
更新：  每步后，过载的 expert b_i −= γ，空闲的 b_i += γ
```

- 因为偏置只改变「选谁」，不改变输出的加权，也不产生梯度，语言建模目标不被扭曲；V3 还保留了一个很小的序列级均衡 loss 作为兜底。
- 代价：需要一个额外的统计和更新机制，且 γ 要调；它减少了辅助 loss 的副作用，但没有保证效果总是更好，是否替换要在自己的规模上验证。

**DeepSeekMoE 的两个结构点：**
- **fine-grained expert：** 把每个大 expert 切成多个小的，激活数相应增多（256 个里取 8 个）。组合数暴增，专精更细。
- **shared expert：** 少数几个 expert 对每个 token 都激活，吸收通用知识，让 routed expert 去专精，减少 routed expert 之间的冗余。

**z-loss（ST-MoE）：** 对 router logits 的 log-sum-exp 的平方加一个小惩罚，防止 logits 越长越大，减小数值不稳定和 one-hot 化；系数通常很小（约 1e-3 量级）。

**Staff 层：**
- shared expert 在 expert 并行里也有好处：它对所有 token 都算，可以和 all-to-all 通信重叠，隐藏一部分通信延迟。
- 如果自己的 MoE 训练出现「loss 周期性尖峰」，先查 router 熵和每个 expert 的占比，往往在 loss 之前就出现异常，这比等 loss 报警更早。
