---
id: kafka-reliability-follower-isr-three-conditions
node: reliability.guarantees
type: qa
step: 4
source: kafka-2e
---
## Q
一个跟随者副本（follower replica）要被算作同步副本、留在 ISR（in-sync replicas，同步副本集合）里，必须同时满足哪三个条件？只要有一个不满足会怎样？

## A
三个条件：1）与控制器保持活跃会话，也就是在 `broker.session.timeout.ms`（默认 9 秒）内向 KRaft 控制器发送过心跳（Kafka 4.0 移除 ZooKeeper 之前，是与 ZooKeeper 保持会话，默认 18 秒）；2）最近 30 秒（`replica.lag.time.max.ms`，2.5 之前默认 10 秒）内从首领那里复制过消息；3）不仅复制过消息，而且是复制到了**最新**的消息——单纯「还在复制，但一直追不上最新进度」超过 30 秒同样不合格。只要有一条不满足（比如与控制器断连、停止复制，或复制滞后超过 30 秒），这个副本就会被判定为不同步，移出 ISR；之后只要重新满足条件（比如恢复与控制器的会话并追上最新消息）就能重新加入 ISR。
