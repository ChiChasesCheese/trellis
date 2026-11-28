---
id: hi-sdx-fu-auction-close-exactly-once
node: more.fu-auction
type: qa
step: 3
---
## Q
**多个调度器同时触发拍卖结束，怎么保证结算只发生一次**｜补充 · 在线拍卖 · 追问

面试官：「为了高可用，多个调度器实例可能在同一场拍卖结束时间附近都来触发关闭。怎样保证确定赢家和发通知这些副作用恰好执行一次？」

## A
**结论。** 所有关闭尝试路由到该拍卖专属的串行 actor，再用一条条件写：`UPDATE auctions SET status='closed', close_token=:token WHERE id=:id AND status='active'`。只有第一个尝试能命中，其余尝试匹配到零行直接返回「已关闭」。

**要点。**
- **串行化：** 尝试先在 actor 里排队，不会各自去和数据库竞争。
- **条件写：** 同一个原子操作里把状态改为 closed 并记下唯一的 close_token。
- **副作用：** 只有条件写成功的那一次才去确定赢家和发通知，之后的尝试看到已关闭就短路。
