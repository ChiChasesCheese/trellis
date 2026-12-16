---
id: msd-agents-multi-surface-conversation
node: agents.multi-surface
type: qa
step: 4
---
## Q
**深挖 · 一个会话模型、跨入口交接、各入口的能力差异**｜多入口 agent

面试官：「用户在 Slack 里让 agent 查一个故障，查到一半说『我回控制台看』，打开控制台能接着聊吗？控制台能画图，Slack 不能，agent 怎么知道该怎么回？批准请求发到 Slack，他在控制台点了批准，行不行？」

## A
**一句话。** 会话是核心里一个与入口无关的对象：身份、消息序列、运行、批准、事件日志；入口只是会话的一个"视图"。每次发消息时入口带上自己的能力声明，agent 据此选择输出格式；交接就是同一个会话 ID 在另一个入口被打开；批准请求属于会话，任何已认证的有权限者在任何入口响应都有效。

```mermaid
flowchart TB
  subgraph SESS["会话 s_123"]
    MSG["消息序列"]
    RN["运行"]
    AP["批准请求"]
  end
  SL["Slack 线程 s_123"] --> SESS
  DBD["控制台 会话页 s_123"] --> SESS
  CLI2["CLI 指定 s_123"] --> SESS
  AP -->|"任一入口批准"| RN
```

**会话模型。**
- `Session {id, owner_user, team, origin_surface, created_at}`；`Message {seq, role, content, surface, author}`——每条消息记着来自哪个入口、谁发的；`Run`（一次持久运行）；`Approval {id, plan, status, approved_by, expires_at}`。
- 入口绑定表：`(surface, 外部ID) → session_id`，如（Slack，频道+线程）、（控制台，页面会话）。一个会话可以有多个绑定。
- 多人会话（Slack 线程里几个人）：每条消息有 `author`，当前用户是**当前发言人**，有效权限 = agent 范围 ∩ 该发言人的权限，不能用别人的权限替他执行。

**交接。**
- Slack → 控制台：用户在控制台的会话列表里打开同一个会话，历史完整，包括工具调用和批准；agent 的上下文来自会话库，与入口无关。
- 控制台 → CLI：`agent --session s_123`。会话归属同一用户或同一团队才可打开。
- 结果同步：在任一入口追加的消息，其他已订阅入口通过事件流实时看到。

**能力协商。** 每次请求带 `capabilities`：`{markdown: true, charts: true, buttons: true, max_message_chars: 3000, interactive: false}`。agent 的输出走一个"内容块"中间表示（文本、表格、图表、操作按钮），由适配器渲染：控制台画真图表，Slack 把图表降级成一张图片或表格文字，CLI 输出表格或 JSON。agent 不需要知道细节，只需要输出能降级的块。

**批准的跨入口一致。**
1. 批准请求发布到会话事件流，所有入口都渲染它：Slack 是按钮，控制台是弹窗，CLI 是提示或链接。
2. 响应带上响应者的平台身份；核心校验：是会话所有者或有权限的团队成员，计划未过期，状态仍是 `waiting`。
3. 状态变更用"仅当仍为 waiting 才改成 active"的条件更新，所以两个入口同时点批准和拒绝只有一个生效。

**故障与处理。**
- **能力丢失：** 在 Slack 里要求画图：降级成表格并告诉用户"在控制台打开可以看图表"，附会话链接。
- **会话越权打开：** 打开会话时重新校验权限，不凭链接放行。
- **同时从两个入口发消息：** 消息按到达顺序分配 `seq`，运行处理中的新消息排队，不并发启动第二个运行。
