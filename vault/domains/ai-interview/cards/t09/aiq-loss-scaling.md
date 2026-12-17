---
id: aiq-loss-scaling
node: t09.mixed-precision-fp16-bf16-loss-scaling
type: qa
step: 3
tags: [面试题, aiei::9.6]
---
## Q
**Loss scaling · 动态缩放的运作**｜面试题 · 必会

什么是 loss scaling？dynamic loss scaling 怎么工作？为什么 BF16 不需要？

## A
**一句话：** FP16 里很小的梯度会下溢成 0；先把 loss 乘一个大系数 S，反向传播出来的梯度也等比放大 S 倍，躲开下溢，更新前再除回 S。动态版本根据有没有 inf/NaN 自动调 S。

例子：某个梯度真值是 1e-8，小于 FP16 能表示的一半最小数（约 3e-8），直接变 0。乘 S=65,536 后是 6.6e-4，落在 FP16 的正规数范围（≥ 6.1e-5），精度也完整；除回 S 前要先转成 FP32，否则除出来又会下溢。

```mermaid
flowchart TD
  A[loss 乘 S] --> B[反向传播]
  B --> C{梯度有 inf 或 NaN}
  C -- 是 --> D[跳过 step S 减半]
  C -- 否 --> E[梯度除以 S]
  E --> F[clip 然后 step]
  F --> G{连续 N 步正常}
  G -- 是 --> H[S 翻倍]
```

- **静态 vs 动态：** 静态 S 要手调：小了仍下溢，大了溢出成 inf。动态是自动试探：一直涨到刚好溢出，再退一半。
- **PyTorch GradScaler 默认值：** 初始 S=65,536（2¹⁶），增长因子 2，回退因子 0.5，连续 2,000 步无溢出才翻倍。
- **顺序：** gradient clipping 必须在 unscale 之后，否则 clip 的阈值是拿放大后的梯度比的（`scaler.unscale_(optimizer)` 再 `clip_grad_norm_`）。
- **BF16 不需要：** 指数位和 FP32 相同，最小正规数约 1e-38，梯度不会下溢。

**Staff 层：**
- 训练刚开始前几十步出现「跳过 step」是正常的（S 从 65,536 往下退）；如果 S 一路掉到 1 以下、或每隔几步就溢出，说明不是缩放问题，而是真的发散（学习率、数据、初始化），此时要看 grad norm。
- 跳过的 step 要同步处理：optimizer 没动，但 LR scheduler 不该前进，否则 LR 曲线和实际更新数错位；PyTorch 会对「先 scheduler.step 后 optimizer.step」发警告，这是原因。
- 分布式下每个 rank 都要对「有没有 inf」达成一致（对标志做 all-reduce，即跨卡汇总），否则有的 rank 跳过、有的更新，权重分叉。
