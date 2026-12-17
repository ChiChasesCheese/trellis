---
id: aiq-lr-schedule
node: t06.learning-rate-schedule-warmup-cosine-decay-lr-sc
type: qa
step: 1
tags: [面试题, aiei::6.16]
---
## Q
**LR schedule · warmup 加 cosine decay**｜面试题 · 必会

什么是 learning rate schedule？LLM 为什么用 warmup 加 cosine decay？

## A
**一句话：** Schedule 让学习率随训练步数变化：先在前 1–5% 的步数里从 0 线性升到峰值（warmup），再沿余弦曲线降到峰值的约 10%（decay）。早期要小心，后期要精细。

```mermaid
flowchart TD
  A[步数 0] --> B[warmup 线性升到峰值]
  B --> C[cosine 平滑下降]
  C --> D[到达最低 lr 约 10 百分比]
```

**公式：** `lr(t) = lr_min + 0.5·(lr_peak − lr_min)·(1 + cos(π·p))`，p = 衰减阶段已走的比例。

**数字例子：** 峰值 3e-4，最低 3e-5：

| p | lr |
|---|---|
| 0 | 3.0e-4 |
| 0.25 | 2.6e-4 |
| 0.5 | 1.65e-4 |
| 0.75 | 7.0e-5 |
| 1 | 3.0e-5 |

前半程只降了约一半，余弦曲线在峰值附近平缓，在中段下降最快，末端再变平。

**为什么要 warmup：**
- 随机初始化时 gradient 噪声大、方向不可靠，大步更新可能把权重推到坏区域。
- Adam 的二阶矩 v 刚开始估计很不准，早期步长不可信，warmup 给它时间积累统计。

**为什么要 decay：** 后期 gradient 噪声成了主要误差，降低 η 让参数在好的区域里收敛，loss 在衰减阶段通常明显下一个台阶。

**Staff 层：**
- Cosine 要**事先知道总步数**，中途想多训就得重新规划。**WSD**（warmup-stable-decay）：长段保持峰值不变，最后一小段才衰减；可以随时从平台期的任一 checkpoint 开始衰减，方便续训和比较不同的训练预算。
- Chinchilla 的训练实验发现：cosine 周期要和实际训练长度一致，周期明显长于训练时，终点 lr 还没降下来，最终 loss 偏高。
- 最低 lr 取峰值的 10% 是惯例，不是定律；设成 0 或 1% 的配方也存在，需要小规模实验确认。
- 监控：把实际 lr 曲线画出来核对，gradient accumulation 或 resume 时步数计错会让曲线明显走样。
