---
id: aiq-pipeline-bubble
node: t09.pipeline-parallelism-bubble
type: qa
step: 1
tags: [面试题, aiei::9.22]
---
## Q
**Pipeline parallelism · bubble 的计算与应对**｜面试题 · 必会

pipeline parallelism 怎么工作？bubble 是什么，怎么算、怎么降？

## A
**一句话：** 把模型按层切成 p 段，每段一张卡，micro-batch 像流水线一样依次流过。开头和结尾总有卡在等，这段空闲就是 bubble；把一个 batch 切成 m 个 micro-batch，bubble 占比 = (p−1) / (m+p−1)。

| p（段数） | m（micro-batch 数） | bubble |
|---|---|---|
| 4 | 4 | 3/7 = 42.9% |
| 4 | 16 | 3/19 = 15.8% |
| 8 | 32 | 7/39 = 17.9% |
| 4 | ≥58 | < 5% |

按「相对理想时间」的写法是 (p−1)/m，p=4、m=16 是 18.75%；两种写法都在用，说清分母。经验：m ≥ 4p 时 bubble 约 15–20%。

**调度：**
- **GPipe：** 所有 micro-batch 先全部 forward，再全部 backward。bubble 如上，但要同时存 m 份 activation。
- **1F1B：** 预热后每段交替做一次 forward、一次 backward。bubble 相同，但 backward 早早释放 activation，每段最多存约 p 份，显存与 m 无关。
- **interleaved 1F1B：** 每张卡负责 v 个不连续的小段，bubble 降到约 1/v；代价是通信量乘 v。例：p=4、m=16、v=2，bubble 约 8.6%。

**Staff 层：**
- 降 bubble 的主要杠杆是加大 m，但 m = 全局 batch ÷ (micro-batch × 数据并行度)，受 critical batch size 限制：batch 已经够大时，再加 m 等于浪费，此时 interleaved 或 zero-bubble 类调度（把 backward 拆成「算激活梯度」和「算权重梯度」，用后者填空）才有用。
- 段间只传一个 b·s·h 的激活，通信量小、可点对点，所以 pipeline 适合跨节点；但各段耗时必须均衡，第一段有 embedding、最后一段有 LM head 和 loss，要少放几层，否则最慢的一段决定整体速度。
- bubble 只是理论值，真实损失还包括各段不均衡和段间等待，要用每个 rank 的时间线实测。
