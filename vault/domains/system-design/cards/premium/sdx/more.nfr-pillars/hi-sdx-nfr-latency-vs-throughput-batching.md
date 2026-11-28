---
id: hi-sdx-nfr-latency-vs-throughput-batching
node: more.nfr-pillars
type: qa
step: 4
---
## Q
**批量写提高吞吐的同时伤害什么**｜补充 · 非功能需求 · 加分

面试官：「批处理写入能提高吞吐，却会伤害哪个指标？为什么？总体的权衡是什么？」

## A
**结论。** 伤害单条延迟。批处理把每次请求的固定成本（系统调用、网络帧、fsync）摊到很多条上，吞吐上升，但每一条要等批填满或定时器到期。

**要点。**
- **同一杠杆到处都在：** Kafka 的 `linger.ms`，数据库的组提交（group commit），TCP 的 Nagle 算法。
- **怎么选：** 面向用户的路径延迟优先；批量和异步路径吞吐优先。
