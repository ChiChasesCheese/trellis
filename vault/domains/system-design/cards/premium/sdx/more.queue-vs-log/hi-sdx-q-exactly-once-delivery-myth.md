---
id: hi-sdx-q-exactly-once-delivery-myth
node: more.queue-vs-log
type: qa
step: 6
---
## Q
**消息 broker 能提供 exactly-once 投递吗**｜补充 · 队列与日志 · 追问

面试官：「面试官问：消息 broker 能保证 exactly-once 投递吗？资深一点的回答应该是什么？」

## A
**结论。** 不能。在不可靠网络上，exactly-once 投递不可能：ack 丢了，发送方分不清是「已处理但 ack 丢了」还是「根本没处理」，只能选重试（可能重复）或不重试（可能丢失）。系统实现的是效果上的恰好一次处理：至少一次投递加消费端去重。

**要点。**
- **去重的手段：** 幂等键、把 offset 和输出放进同一个事务（Kafka transactions 的做法）、或本身天然幂等的写（按键覆盖）。
- **保证在哪里：** 在两端的端点上，不在管道里。
- **回答方式：** 先说「投递做不到」，再说「处理可以做到效果一次」，并点出具体的去重手段。

**易错。**
- **直接回答「Kafka 支持」：** Kafka 的事务只覆盖读 Kafka 写 Kafka 的闭环，写外部系统仍要自己幂等。
