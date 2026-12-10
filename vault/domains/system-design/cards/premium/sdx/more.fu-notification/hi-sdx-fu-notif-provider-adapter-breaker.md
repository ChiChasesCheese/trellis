---
id: hi-sdx-fu-notif-provider-adapter-breaker
node: more.fu-notification
type: qa
step: 2
---
## Q
**通知系统直接调各厂商 SDK，还是做统一渠道适配层**｜补充 · 通知系统 · 追问

面试官：「通知系统通过 APNs、Twilio、SendGrid 分别发 push、短信、邮件，三者限速规则和错误码各不相同。业务里直接调 SDK，和统一的渠道适配层相比取舍是什么？适配层怎么决定故障转移？」

## A
**结论。** 直接调 SDK 上手最快，但各厂商特有的错误（APNs 的 410 Unregistered、Twilio 的号码格式错误、SendGrid 的退信）散落在业务代码里，没有统一的重试退避，加一个厂商就要重做一遍。适配层把错误归一成少数几种结果，在同一接口后为每个厂商各自维护限速器和熔断器。

**要点。**
- **归一的结果：** permanent_failure、transient_failure、success。
- **故障转移：** 某厂商的熔断器打开（transient_failure 比率超过阈值），适配层自动把该渠道后续发送路由到备用厂商，业务逻辑不用感知。
