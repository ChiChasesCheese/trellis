---
id: aiq-fsdp-comm-cost
node: t09.ddp-fsdp-zero
type: qa
step: 3
tags: [讲解]
---
## Q
**FSDP 的一层 · 通信顺序与 HSDP**｜讲解 · 追问

FSDP（完全分片）训练一层时具体发生什么通信？为什么通信量是 DDP 的 1.5 倍？什么时候改用 HSDP？

## A
**一句话：** 每层 forward 前 all-gather 权重，用完立即丢掉；backward 前再 all-gather 一次，算完梯度用 reduce-scatter 把梯度分片还回各卡。三次通信各约 Ψ，总计 3Ψ；DDP 的 all-reduce 等于 reduce-scatter + all-gather，是 2Ψ。

| 阶段 | 通信 | 为什么 |
|---|---|---|
| forward（每层） | all-gather 权重 | 每卡只有 1/N，算这层需要完整权重 |
| backward（每层） | all-gather 权重 | forward 后已释放，要再取 |
| backward（每层） | reduce-scatter 梯度 | 求和后每卡只留自己那份 |
| step | 无 | 每卡只更新自己的 1/N |

**数字（假设：7B，BF16，8 卡，ring）：** Ψ 字节 = 14 GB，每卡每步发送 DDP 为 24.5 GB，FSDP 为 3 × 7/8 × 14 = 36.75 GB（1.5 倍）。

**HSDP：** 在节点内分片（每个节点 8 卡用 FSDP），节点之间复制（用梯度 all-reduce）。节点间每卡只需 all-reduce 自己那份 14/8 = 1.75 GB 的梯度，约 2×1.75 = 3.5 GB，比全局 FSDP 低一个数量级，慢速链路的压力被拿掉；代价是显存只÷8，不÷总卡数。

**Staff 层：**
- 把 reshard_after_forward 关掉（forward 后不释放权重，backward 不再 gather），通信降回 2Ψ，显存换通信，相当于 ZeRO-2；选哪个看显存余量。
- 通信隐藏靠预取：算第 i 层时 gather 第 i+1 层；wrap 的粒度太细会让 gather 太小、延迟占大头，太粗则峰值显存大，一般以一个 transformer block 为单位。
- 判断是否通信受限：profiler 里看 all-gather 的 kernel 是否和 matmul 重叠；如果每层都有 GPU 空闲的间隙，就是 HSDP 或减小分片范围的信号。
