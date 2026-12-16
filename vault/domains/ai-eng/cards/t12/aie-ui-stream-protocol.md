---
id: aie-ui-stream-protocol
node: t12.streaming
type: qa
step: 1
tags: [摘要]
---
## Q
**把模型的回答流到浏览器 · 线上格式**｜摘要 · 必会

浏览器要边生成边显示模型的回答，中间还有工具调用和审批。传输用什么？一次回答在线路上是什么样子？为什么只流纯文本不够？

## A
**传输层：SSE（Server-Sent Events，服务器推送事件）。** 一次普通的 HTTP 响应，`Content-Type: text/event-stream`，连接保持打开，服务器分批写出事件。单向：只有服务器往客户端发，客户端要说话（取消、批准）另发一个普通请求。

**SSE 的帧格式：**
- 一个事件是若干行 `字段: 值`，**以一个空行结束**；
- 字段：`data`（内容，多行 `data:` 用换行连接）、`id`（事件序号，浏览器记住它，重连时放进 `Last-Event-ID` 请求头）、`event`（事件名）、`retry`（重连等待毫秒数）；
- 以冒号开头的行是注释，会被忽略，用来做**心跳**，规范建议每 15 秒左右一条，防止老的代理因空闲断开连接。

**为什么纯文本流不够：** 文本流只能把一块块文字拼起来；一次 agent 回答里还有推理、工具调用及其参数和结果、等待批准、步骤边界、错误。所以每一帧是带 `type` 的 JSON，客户端按类型把它放到对应的位置。

**一种常用的约定（AI SDK 的 UI message stream）：** 每帧 `data: {JSON}`，以 `data: [DONE]` 结束，自定义后端需要加响应头 `x-vercel-ai-ui-message-stream: v1`。

| 帧类型 | 含义 |
|---|---|
| `start` / `finish` | 一条消息的开始和结束；`finish` 带 `finishReason`（`stop`、`length`、`content-filter`、`tool-calls`、`interrupted`、`error`、`other`） |
| `start-step` / `finish-step` | 一次模型调用（一步）的边界；有工具循环时一条消息含多步 |
| `text-start` / `text-delta` / `text-end` | 一个文字块，**每块有 id** |
| `reasoning-*` | 推理块，同样的三段式 |
| `tool-input-start` / `-delta` / `-available` | 工具参数边生成边流出，`available` 表示参数完整、可以执行 |
| `tool-output-available` | 工具结果 |
| `tool-approval-request` / `-response` | 需要批准，以及批准结果 |
| `data-*` | 自定义的结构化数据（图表、表格） |
| `error`、`abort` | 出错、被中止 |

```mermaid
%%{init: {'sequence': {'actorMargin': 16, 'width': 104, 'messageMargin': 28}}}%%
sequenceDiagram
  autonumber
  participant B as Browser
  participant S as Server
  B->>S: POST messages
  S-->>B: start, start-step
  S-->>B: text-delta xN
  S-->>B: tool-input-available
  S-->>B: tool-output-available
  S-->>B: finish, [DONE]
```

1. 浏览器发一次 POST，带上对话；2. 服务器开流，先发 `start` 和第一步的 `start-step`；3. 文字一块块来；4. 模型决定调用工具，参数完整时发 `tool-input-available`；5. 服务器执行工具，发结果；6. 最后 `finish` 和 `[DONE]`。

**没有 `[DONE]` 就结束的流不是正常结束**，是连接被断开，客户端要按断线处理（见重连）。

<details class="pt" markdown="1"><summary>出处</summary>

MDN《Using server-sent events》（developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events，2026-12-15 读：text/event-stream、字段、注释行作保活）；WHATWG HTML 标准 §9.2 Server-sent events（html.spec.whatwg.org/multipage/server-sent-events.html，2026-12-15 读：Last-Event-ID、每 15 秒左右发注释行）；AI SDK 文档《Stream Protocols》（ai-sdk.dev/docs/ai-sdk-ui/stream-protocol，2026-12-15 读：各帧类型与 `[DONE]`）

</details>
