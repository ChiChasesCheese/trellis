---
id: hi-sdx-fu-calendar-sync-token-invalid
node: more.fu-calendar
type: qa
step: 3
---
## Q
**日历增量同步令牌过期了怎么办**｜补充 · 日历 · 追问

面试官：「日历客户端用不透明的 sync token 向服务端要「自上次同步以来的变化」。服务端无法再识别这个令牌时，CalDAV 和 Google Calendar API 各怎么处理？它们共享什么原则？」

## A
**结论。** 两者都明确告诉客户端「令牌太旧，请重新开始」，让客户端做一次全量同步，而不是悄悄返回一份不完整的增量。原则是服务端不承诺永远保留完整变更历史。

**要点。**
- **CalDAV（RFC 6578 sync-collection）：** 令牌不可用时返回 `DAV:valid-sync-token` 前置条件失败，客户端用空令牌重新发起。
- **Google Calendar API：** 返回 HTTP `410 Gone`，客户端清空本地状态后做全量同步。
- **设计含义：** 变更日志可以只保留有限窗口；客户端必须实现「全量重同步」这条路径。
