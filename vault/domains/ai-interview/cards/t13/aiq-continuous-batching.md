---
id: aiq-continuous-batching
node: t13.continuous-batching
type: qa
step: 1
tags: [面试题, aiei::13.16]
---
## Q
**Continuous batching**｜面试题 · 必会

什么是 continuous batching？它和 static batching 比，GPU 利用率差在哪？算一个例子，并说明它带来的新问题。

## A
**一句话：** static batching 凑一批请求一起跑，等最长的那条结束才放新请求进来；continuous batching（也叫 iteration-level scheduling）在每个 decode 步之后更新 batch：完成的序列立刻移出，等待的请求立刻补进来。

```mermaid
flowchart TD
  A[等待队列] --> B[调度器 每步一次]
  B --> C[每序列走一步 decode]
  C --> D{有序列结束吗}
  D -->|有| E[释放它的 KV 块]
  E --> F[从队列补入新请求]
  D -->|没有| B
  F --> B
```

**例子：** 4 条请求输出 20、50、100、400 个 token。static batch 要跑 400 步，4 个槽位 × 400 = 1,600 个槽位步，有用的只有 570，利用率约 36%；短请求早就结束，槽位空着，新请求也进不来。continuous batching 里一条结束就补上新的，槽位几乎一直有活。

**它依赖什么：** 每条序列的 KV 长度不同，要按序列分别管理，所以配合 PagedAttention 的分页最自然；prefill 的新请求要和正在 decode 的序列混在同一步里调度。

**Staff 层：**
- 新问题：长 prompt 的 prefill 进来后，那一步会很久，同 batch 的 decode 序列 TPOT 突然抖高。解法是 chunked prefill，把长 prompt 切块，每步只带一小块。
- 吞吐收益取决于输出长度的差异：长度越分散、并发越大，收益越高；输出长度几乎一样的批处理任务，收益小。
- KV 显存满时调度器要做抢占：把某条序列踢出去，等有空间再重算或从 CPU 换回来。抢占频繁说明并发设得过高或显存不够，是排队延迟和尾部延迟的来源。
- 有了它，容量规划的单位变成「每卡能同时维持多少条活跃序列」，由 KV 显存决定，不再是固定的 batch 大小。
