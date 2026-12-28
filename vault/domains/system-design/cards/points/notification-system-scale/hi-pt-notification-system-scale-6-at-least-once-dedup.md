---
id: hi-pt-notification-system-scale-6-at-least-once-dedup
node: qb.sd.notification-system-scale.points
type: qa
step: 7
---
## Q
**百万级通知系统 · 至少一次与去重**｜追问 · 出自：百万级通知系统 › 深入 4

通知系统要保证送达，又尽量不让用户收到重复通知。怎么设计重试与去重？

## A
**至少一次。** 每阶段先持久化再确认上游（处理成功后才提交 Kafka 偏移量）；失败进重试队列，退避例如 1 秒、5 秒、30 秒、5 分钟加抖动，最后进 DLQ 并告警。
**去重。** 投递键 (notification_id, user_id, 渠道)，发送前 Redis SET NX 短 TTL 占位，发送成功后写长 TTL 的已发送标记。占位若用长 TTL，发送前崩溃就会丢通知。
**边界。** 发送成功但标记写入前崩溃仍可能重复；验证码用服务商侧幂等键。精确一次端到端做不到。

```mermaid
flowchart TB
    K["Kafka 消息"] --> D{"查标记，SET NX 占位"}
    D -- "已发送" --> X["跳过，不重发"]
    D -- "别人占着" --> R
    D -- "占位成功" --> S["发送"]
    S -- "成功" --> O["写已发送标记，提交偏移量"]
    S -- "失败，释放占位" --> R["重试队列：1s / 5s / 30s / 5min + 抖动"]
    R --> D
    R -- "最后仍失败" --> L["DLQ + 告警"]
```
