---
id: aiq-checkpoint-resume
node: t09.mfu-checkpoint-resume-training-monitoring
type: qa
step: 4
tags: [面试题, aiei::9.16]
---
## Q
**Checkpoint · 内容、频率与恢复**｜面试题 · 必会

一个完整的训练 checkpoint 要存什么？故障后怎么精确恢复？多久存一次？

## A
**一句话：** 要存的不只是权重：optimizer 状态、LR scheduler、每个 rank 的随机数状态、step 与 token 计数、数据读取位置，缺一个，续训就偏离原轨迹。大模型用分片写入，每个 rank 只写自己那份。

| 内容 | 为什么 |
|---|---|
| 权重（含 FP32 master） | 模型本身 |
| optimizer 的 m、v | 丢了等于重新预热 Adam，loss 会跳 |
| scheduler、grad scaler 状态 | LR 位置、FP16 的 scale |
| RNG（每 rank） | dropout、数据增强可复现 |
| step、已见 token 数 | 日志与 schedule 的坐标 |
| 数据位置 | 不重复、不遗漏 |

```mermaid
flowchart TD
  A[作业启动] --> B{有完整 checkpoint}
  B -- 否 --> C[从头训练]
  B -- 是 --> D[各 rank 读自己的分片]
  D --> E[恢复优化器 调度器 RNG]
  E --> F[数据跳到已消费位置]
  F --> G[核对 loss 连续]
```

**大小：** 7B 的 FP32 master + m + v = 12 字节/参数 = 84 GB，加 BF16 权重共约 98 GB；16 位的权重快照只有 14 GB，可以用来做评测和推理，但不能续训。

**怎么写：**
- 分片并行写（PyTorch 的 distributed checkpoint）：每个 rank 写自己的分片，速度随卡数增加；恢复时可以用不同的卡数重新分片（reshard）。
- 异步：先把状态拷到 CPU 内存，训练继续，后台线程写盘；训练只停一次内存拷贝的时间。
- 原子：先写临时目录，写完再改名或写一个 complete 标记；崩在写到一半的目录必须能被识别并忽略。
- 保留最近 K 个和 eval 最好的；收到抢占信号（SIGTERM）时立刻存一份。

**Staff 层：**
- 频率用 Young/Daly 公式估：最优间隔 ≈ √(2 × 一次写入耗时 × 系统平均故障间隔)。假设单卡 MTBF 5 万小时，16,384 张卡的系统 MTBF 约 3 小时；一次 checkpoint 阻塞 60 秒，最优间隔 √(2×60×10,800) ≈ 1,140 秒 ≈ 19 分钟。规模越大故障越频繁，必须越快越密地存。这个量级有实证：Llama 3 405B 预训练的 54 天快照里有 419 次非计划中断，约每 3 小时一次。
- 恢复的验收标准：续训后前几十步的 loss 和 grad norm 应与故障前的曲线连续；如果出现跳变，多半是 optimizer 状态或数据位置没恢复。
- 保存时自己先 load 一次校验（至少定期做），checkpoint 写成功不等于能读回来。
