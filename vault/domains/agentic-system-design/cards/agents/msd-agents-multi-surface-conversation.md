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
**结论。** 会话是核心里与入口无关的对象（身份、消息序列、运行、批准、事件日志），入口只是它的视图：交接就是在另一个入口打开同一个会话 ID；每次请求带能力声明，agent 据此选输出格式；批准属于会话，任何已认证且有权限的人在任一入口响应都有效。

```mermaid
flowchart TB
  subgraph SESS["会话 s_123"]
    MSG["消息序列"]
    RN["运行"]
    AP["批准请求"]
  end
  SL["Slack<br/>线程 s_123"] --> SESS
  DBD["控制台<br/>会话页 s_123"] --> SESS
  CLI2["CLI<br/>指定 s_123"] --> SESS
  AP -->|"任一入口批准"| RN
```

- **模型。** `Session {id, owner_user, team, origin_surface, created_at}`；`Message {seq, role, content, surface, author}`；`Run`；`Approval {id, plan, status, approved_by, expires_at}`。入口绑定表 `(surface, 外部ID) → session_id`（Slack 是频道加线程），一个会话可有多个绑定。
- **多人会话。** 每条消息有 `author`，当前用户是当前发言人，有效权限 = agent 范围 ∩ 该发言人权限，不能用别人的权限替他执行。
- **交接。** Slack → 控制台：在会话列表打开同一会话，历史（含工具调用和批准）完整，上下文来自会话库。控制台 → CLI：`agent --session s_123`。会话须归同一用户或团队，打开时重新校验权限，不凭链接放行。任一入口追加的消息其他入口经事件流实时看到。
- **能力协商。** 请求带 `capabilities`：`{markdown: true, charts: true, buttons: true, max_message_chars: 3000, interactive: false}`。agent 输出"内容块"（文本、表格、图表、按钮），由适配器渲染：控制台画真图表，Slack 降级成图片或表格并提示"在控制台打开可看图表"附会话链接，CLI 出表格或 JSON。
- **批准一致。** 批准请求发布到事件流，所有入口渲染（Slack 按钮、控制台弹窗、CLI 提示或链接）；响应带响应者身份，核心校验是所有者或有权限成员、未过期、状态仍是 `waiting`；用"仅当仍为 waiting 才改"的条件更新，两入口同时批准和拒绝只一个生效。
- **同时发消息。** 按到达顺序分配 `seq`，运行处理中的新消息排队，不并发启动第二个运行。
