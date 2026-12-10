---
id: hi-sdx-fu-ticket-seat-lazy-expiry-update
node: more.fu-ticketmaster
type: qa
step: 4
---
## Q
**座位从 available 到 held，一条 SQL 怎么做到原子且不靠定时清理**｜补充 · 票务预订 · 追问

面试官：「票务预订里，怎样用一条 SQL 让座位从 available 到 held 的转移，不持有跨请求锁，也不依赖后台 cron 清理过期占座，却是原子的？」

## A
**结论。** 一条 WHERE 子句同时检查当前可用性和惰性过期的条件更新：

`UPDATE seats SET status='held', expires_at=now()+interval '10 minutes' WHERE id=:seat AND (status='available' OR (status='held' AND expires_at < now()))`

受影响行数为 1 表示抢到，为 0 表示已被别人占。

**要点。**
- **行级写锁：** 只在语句执行期间短暂持有。
- **后台任务：** 仍可定期归档长期过期的行，但不承担正确性职责。
