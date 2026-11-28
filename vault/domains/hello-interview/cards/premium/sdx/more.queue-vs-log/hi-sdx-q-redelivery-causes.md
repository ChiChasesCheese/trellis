---
id: hi-sdx-q-redelivery-causes
node: more.queue-vs-log
type: qa
step: 7
---
## Q
**代码没 bug 为什么消息还会被处理两次**｜补充 · 队列与日志 · 追问

面试官：「消费者代码没有缺陷，broker 也健康，列出仍会导致同一条消息被处理两次的具体情形。哪一种意味着两个消费者在同时处理它？」

## A
**结论。** 五类原因，其中租约过期那一种是并发的：旧消费者还在跑，broker 已经把消息交给别人。所以去重必须能抗并发，用原子的唯一键插入，不能先读后判。

**要点。**
- **ack 或 offset 提交丢了：** 处理完但提交没落地（崩溃、断网、leader 切换），broker 重新投递。
- **租约过期（并发）：** SQS 的 visibility timeout 到期，或 Kafka 超过 `max.poll.interval.ms` 被踢出组，消息被转给另一个消费者，原来那个还在执行。
- **处理与提交之间发生 rebalance：** 新的分区所有者从上次提交的 offset 开始。
- **人为重放：** DLQ 重驱、重置 offset、回填。
- **生产者在模糊 ack 后重发：** 同一业务事件带着不同的 broker 消息 id 到达，去重键只能用生产者给的业务事件 id，不能用 broker 的 message id 或 offset。
