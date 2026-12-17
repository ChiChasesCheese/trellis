---
id: aiq-speculative-decoding
node: t13.speculative-decoding
type: qa
step: 1
tags: [面试题, aiei::13.22]
---
## Q
**Speculative decoding · 原理**｜面试题 · 必会

speculative decoding 怎么在不改变输出分布的前提下让 decode 变快？accept / reject 的规则是什么？为什么说输出和只用大模型一模一样？

## A
**一句话：** 小的 draft 模型先连续猜 γ 个 token，大的 target 模型用一次前向把这 γ 个位置全部验证（验证多个 token 的代价和生成一个差不多：decode 的时间花在读权重上，多算几个 token 的算力是闲着的）。验证通过的保留，第一个被拒的位置用修正后的分布重采样，后面的猜测丢弃。

```mermaid
flowchart TD
  A[draft 猜 γ 个] --> B[target 一次前向并行打分]
  B --> C[从左到右逐个检查]
  C -->|接受| D[检查下一个]
  C -->|拒绝| E[按修正分布重采样 丢弃后面]
  D -->|全部通过| F[target 再多采样 1 个]
  E --> G[下一轮]
  F --> G
```

**规则：** 位置 i 的 draft token x 对应 draft 概率 q(x)、target 概率 p(x)：
- 以概率 min(1, p(x) ÷ q(x)) 接受；p ≥ q 时必接受。
- 拒绝时从 norm(max(0, p − q)) 里重采样一个 token。
- 全部接受时，target 那次前向还免费多给出下一个位置的分布，再采样 1 个，所以一轮最少 1 个 token，最多 γ + 1 个。

可以证明每个位置产出 token 的分布恰好等于 p：被接受的概率质量是 min(p, q)，被拒后补的质量是 max(0, p − q)，两者相加就是 p。

**速度账：** α 是单个 token 的接受率，一轮期望产出 (1 − α^(γ+1)) ÷ (1 − α) 个 token；draft 一步的成本是 target 的 c 倍时，加速比约 (1 − α^(γ+1)) ÷ ((1 − α)(γc + 1))。γ = 4、c = 0.05：

| α | 每轮 token | 加速比 |
|---|---|---|
| 0.5 | 1.94 | 约 1.6× |
| 0.8 | 3.36 | 约 2.8× |
| 0.9 | 4.10 | 约 3.4× |

**Staff 层：**
- 接受率取决于 draft 和 target 的分布有多接近：同系列的小模型（70B 配 1B 同家族）好于随便找个小模型；任务越可预测（代码、固定格式）α 越高。
- greedy（T = 0）时规则退化成「draft 的 token 等于 target 的 argmax 就接受」，仍然精确。
- 无损只说分布，不说延迟：要实测 TPOT 和 p95，而不是看平均接受长度。
