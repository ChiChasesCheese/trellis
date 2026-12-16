---
id: vcl-aisdk-ui-stream-protocol
node: stack.ai-sdk
type: qa
step: 4
---
## Q
AI SDK 把模型输出流式推给浏览器时用什么协议？一个带工具调用的回答在线路上长什么样？

## A
**UI message stream（data stream protocol）基于 SSE（服务器单向推送的 HTTP 流，每个事件一行 `data: {...}`），帧是带类型的 JSON，以字面量 `data: [DONE]` 结束。**自己写后端（如 FastAPI）必须设响应头 `x-vercel-ai-ui-message-stream: v1`。文档选 SSE 的理由：标准化、ping 保活、重连、更好的缓存处理。

**三层帧：**
- **消息：** `start`（可带 `messageId`、`messageMetadata`）→ 若干步 → `finish`（`finishReason`：`stop`、`length`、`content-filter`、`tool-calls`、`interrupted`、`error`、`other`）。
- **步：** 每次模型调用是 `start-step` … `finish-step`；先调工具再回答就是多段 step 拼成一条助手消息。
- **内容块：** `text-start` / `text-delta` / `text-end`，reasoning 同样三段，用 `id` 区分块；工具有 `tool-input-start`、`tool-input-delta`（参数 JSON 片段边生成边推）、`tool-input-available`（参数完整，可执行）、`tool-output-available`、`tool-approval-request` / `tool-approval-response`、`tool-output-denied`。另有 `data-*`（自定义结构化数据）、`source-url`、`file`、`message-metadata`、`error`、`abort`、`reset-step`、`steering-message`。

```mermaid
%%{init: {'sequence': {'wrap': false}}}%%
sequenceDiagram
  participant S as 服务端
  participant C as 浏览器
  S->>C: start
  S->>C: start-step
  S->>C: tool-input-start
  S->>C: tool-input-delta ×N
  S->>C: tool-input-available
  S->>C: tool-output-available
  S->>C: finish-step
  S->>C: start-step
  S->>C: text-start
  S->>C: text-delta ×N
  S->>C: text-end
  S->>C: finish-step
  S->>C: finish
  S->>C: [DONE]
```

**客户端解析：**
- 一个 TCP 包可能装半个帧，按换行缓冲后再解析 JSON。
- `tool-input-delta` 是不完整 JSON，累积文本按 partial JSON 解析，只做预览。
- 文本块按 `id` 归位，别假设同时只有一个块。
- `reset-step`：某步失败重试时发出，客户端删掉自最近 `start-step` 起收到的所有部件再接新输出。
- 另有纯文本流协议，只支持文本，不能传工具调用。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol（2026-12-15 读）

</details>
