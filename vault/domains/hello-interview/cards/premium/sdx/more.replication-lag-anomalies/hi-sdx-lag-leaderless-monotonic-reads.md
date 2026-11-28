---
id: hi-sdx-lag-leaderless-monotonic-reads
node: more.replication-lag-anomalies
type: qa
step: 1
---
## Q
**W=R=2 的 Dynamo 式存储为什么会读到回退的值**｜补充 · 复制延迟 · 追问

面试官：「Dynamo 式存储，N=3、W=2、R=2。同一个客户端先读到新值，紧接着再读却拿到更旧的值。这是怎么发生的？为什么基于 leader 的修复在这里不适用？」

## A
**结论。** 写是一台一台到达副本的。第一次读的协调者联系 {A, B}，其中 A 已有新值；第二次读联系 {B, C}，两者都还没更新，于是合法地返回旧值。两次 quorum 都有效，quorum 重叠只保证「可能读到最新写入」，不保证「读到后不会再读到旧的」，这是违反了单调读（monotonic reads）。

**要点。**
- **leader 式的修复：** 把会话固定到某个副本。无主存储没有固定副本，每次请求由不同协调者选不同的子集。
- **修复一：** 客户端带上自己见过的最高版本，quorum 结果比它旧就拒绝或重试。
- **修复二：** 同步的 read repair，读到新值的那次操作返回前，先把新值推送到一个写 quorum。
