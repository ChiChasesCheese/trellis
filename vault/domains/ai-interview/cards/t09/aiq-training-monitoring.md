---
id: aiq-training-monitoring
node: t09.mfu-checkpoint-resume-training-monitoring
type: qa
step: 1
tags: [面试题, aiei::9.14]
---
## Q
**训练监控 · 提前发现问题**｜面试题 · 必会

训练一次要跑几周。你监控什么来尽早发现问题？loss 突然飙升时怎么处理？

## A
**一句话：** 看三类信号：优化是否健康（loss、grad norm、LR）、系统是否健康（tokens/s、MFU、数据等待、每个 rank 的 step 时间、GPU 错误）、模型是否真在学（定期 eval loss 和下游小测试）。grad norm 往往比 loss 先动。

| 指标 | 正常 | 异常含义 |
|---|---|---|
| train loss | 平滑下降 | 单步尖峰后恢复可忽略；反复大尖峰是数据或数值问题 |
| grad norm | 平稳或缓慢下降 | 持续上升是不稳定的前兆；NaN/inf 立刻处理 |
| LR 曲线 | 与 schedule 一致 | 形状不对多半是 accumulation 或 warmup 配置错 |
| tokens/s、MFU | 稳定 | 突降：I/O、通信、某张卡变慢 |
| 各 rank step 时间 | 差不多 | 一个 rank 慢，全体都慢（straggler） |
| eval loss | 持续降 | 训练降而 eval 不降：过拟合或数据泄漏 |

```mermaid
flowchart TD
  A[loss 突然上升] --> B{grad norm 先飙}
  B -- 是 --> C[检查该步的 batch]
  B -- 否 --> D[查数值 溢出 与 eval]
  C --> E{重放能复现}
  E -- 是 --> F[回滚 跳过这批数据]
  E -- 否 --> G[降 LR 加 clip 继续观察]
```

**Staff 层：**
- 公开的大模型报告（如 PaLM，它用 Adafactor 而非 Adam）的做法：尖峰出现后回到尖峰前约 100 步的 checkpoint，跳过之后约 200–500 个 batch 的数据再续训；这些尖峰既和数据批次有关，也和当时的参数状态有关，单独换数据或单独重启都不一定够。
- 预防比恢复便宜：Adam 的 β₂ 取 0.95 而非 0.999（对梯度突变反应更快），加 z-loss（惩罚 logits 的 log-sum-exp 偏离 0，约 1e-4 的系数）防止 logits 漂移，用 QK-norm（对 attention 的 Q、K 先做归一化）控制分数大小。
- 大集群里「慢」常常是硬件：每个 rank 记录 step 内各阶段耗时，找出离群的那一张卡；同时盯 GPU 的 ECC 错误和降频，这类问题在几千卡时每周都会出现。
- 每个告警必须有自动动作：NaN → 停机并保留现场；MFU 掉一成 → 告警；eval 异常 → 暂停自动晋升该 checkpoint。
