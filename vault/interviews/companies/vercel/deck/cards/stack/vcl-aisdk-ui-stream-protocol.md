---
id: vcl-aisdk-ui-stream-protocol
node: stack.ai-sdk
type: qa
step: 4
---
## Q
AI SDK 把模型输出流式推给浏览器时用什么协议？一个带工具调用的回答在线路上长什么样？

## A
**协议：** UI message stream（data stream protocol）基于 SSE（Server-Sent Events，服务器单向推送的 HTTP 流，每个事件一行 `data: {...}`）。自己写后端（比如 FastAPI）时必须设响应头 `x-vercel-ai-ui-message-stream: v1`。流以字面量 `data: [DONE]` 结束。文档说选 SSE 是为了标准化、ping 保活、重连能力和更好的缓存处理。

**帧是带类型的 JSON，分三层：**
- **消息生命周期：** `start`（可带 `messageId`、`messageMetadata`）→ 若干步 → `finish`（带 `finishReason`：`stop`、`length`、`content-filter`、`tool-calls`、`interrupted`、`error`、`other`）。
- **步生命周期：** 每次模型调用是 `start-step` … `finish-step`。多步（先调工具再回答）就是多段 step 拼成一条助手消息。
- **内容块：** `text-start` / `text-delta` / `text-end`，reasoning 同样三段，用 `id` 区分同一消息里的不同块；工具有 `tool-input-start`、`tool-input-delta`（参数的 JSON 片段边生成边推）、`tool-input-available`（参数完整，可执行）、`tool-output-available`（结果）、`tool-approval-request` / `tool-approval-response`、`tool-output-denied`。另有 `data-*`（自定义结构化数据）、`source-url`、`file`、`message-metadata`、`error`、`abort`、`reset-step`、`steering-message`。

```mermaid
sequenceDiagram
  participant S as 服务端
  participant C as 浏览器
  S->>C: start
  S->>C: start-step
  S->>C: tool-input-start
  S->>C: tool-input-available
  S->>C: tool-output-available
  S->>C: finish-step
  S->>C: text-delta
  S->>C: finish
  S->>C: [DONE]
```

**客户端解析要点：**
- 一个 TCP 包可能装半个帧，必须按换行缓冲后再解析 JSON。
- `tool-input-delta` 里是不完整的 JSON，UI 把累积文本当 partial JSON 解析，只用来预览。
- 文本块按 `id` 归位，不能假设同时只有一个块。
- `reset-step`：流式的某一步失败重试时，服务端发它，客户端删掉自最近一个 `start-step` 起收到的所有部件，再接新输出。
- 另有纯文本流协议，只支持文本，不能传工具调用。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol（2026-12-15 读）

</details>
