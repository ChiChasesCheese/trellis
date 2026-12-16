---
id: aie-durable-lease-expiry-answer
node: t04.durable-execution-checkpoint
type: qa
step: 5
tags: [面试]
---
## Q
**Durable execution · 面试里被问：worker 的租约过期了，但旧 worker 还在跑，怎么避免两个 worker 都写？**｜面试 · 必会

## A
**用围栏令牌（fencing token）：存储端拒绝更小的令牌，旧 worker 就写不进去；因为租约过期后旧持有者并不知道自己已被取代。** 要点：

- **租约不等于互斥：** 租约（lease）是"在某个时间前这个任务归你"。持有者可能被 GC 暂停、被网络分区、被调度器挂起，醒来时租约已过期、新 worker 已接手，但它**自己并不知道**，仍会写出过期的结果；
- **围栏令牌（fencing token）：** 每次发租约时附带一个**单调递增**的数字。worker 每次写存储都带上它，存储记录见过的最大令牌，**拒绝更小的**。旧 worker 带着旧令牌，写不进去；
- **检查必须在写入发生的那一侧做：** 如果 worker 先自己检查"我还持有吗"再写，暂停可以发生在检查和写之间。条件更新（`UPDATE ... WHERE fence <= :my_fence`）把检查和写合成存储端的一个原子操作；
- **数据库租约表当任务队列：** 领取用条件更新（`SET owner=:w, fence=fence+1, lease_until=now()+30s WHERE state='ready' OR lease_until < now()`）；工作期间定期续租；崩溃则租约过期，任务重新变为可领取。这是**至少一次**投递，同一步骤可能被执行多次，所以步骤要幂等；
- **显式的 run 状态：** `planning`、`awaiting_approval`、`executing`、`result_unknown` 等。接手的 worker 读状态就知道该做什么，不靠猜。尤其是 `result_unknown`：先按幂等键查目标，再决定重做。

```mermaid
sequenceDiagram
  participant A as worker A（令牌 7）
  participant D as 数据库
  participant B as worker B
  A->>D: 领取，fence=7，租约 30s
  Note over A: 长时间暂停
  B->>D: 租约过期，领取，fence=8
  A->>D: 醒来，写结果 (fence=7)
  D-->>A: 拒绝：7 < 8
  B->>D: 写结果 (fence=8)
  D-->>B: 成功
```

**面试官可能追问：**
- **"租约时间怎么定？"** 比一次正常的心跳间隔大得多，比能接受的故障恢复时间小；续租间隔取租约的三分之一左右；
- **"外部系统（第三方 API）不认 fence 怎么办？"** 无法让它拒绝旧令牌，那就必须靠对方的幂等键，并让旧 worker 在发起外部写之前先向自己的存储确认租约；这种情形无法做到绝对安全，要靠对账补；
- **"为什么不用分布式锁？"** 锁有同样的"过期后旧持有者仍在跑"的问题，围栏令牌才是解；
- **"数据库是单点吗？"** 用有强一致条件更新的存储即可，如 Postgres 主库。
