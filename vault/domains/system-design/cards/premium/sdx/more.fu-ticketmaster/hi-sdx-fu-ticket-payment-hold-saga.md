---
id: hi-sdx-fu-ticket-payment-hold-saga
node: more.fu-ticketmaster
type: qa
step: 3
---
## Q
**进入支付页为什么要续占座时间，怎么防重复售出和重复扣款**｜补充 · 票务预订 · 追问

面试官：「票务系统里，进入支付页会把占座（hold）有效期续长，reserve、charge、confirm 的 saga 配合以 hold id 为幂等键的确认，怎样同时防重复售出和重复扣款？」

## A
**结论。** 基础占座时长（如 10 分钟）按浏览和填表算，支付网关会带来延迟、重试和异步 webhook，不续期占座可能在付款中途过期，座位被转卖。saga 为 reserve（已完成）、charging（调用 PSP）、confirmed（同一事务里座位改 sold、订单改 confirmed，以 hold id 为键）。

**要点。**
- **失败补偿：** 扣款失败或 hold 已过期，自动退款或释放。
- **重复 webhook：** 同一个 hold id 的重复支付通知只命中已确认分支并幂等返回，不重新执行状态转移。
