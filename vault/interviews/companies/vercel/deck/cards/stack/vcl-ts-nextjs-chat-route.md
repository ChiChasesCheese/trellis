---
id: vcl-ts-nextjs-chat-route
node: stack.reading-typescript
type: qa
step: 3
---
## Q
Next.js 里一个聊天接口是怎么接起来的：服务端的 route handler 怎么返回流，客户端的 `useChat` 怎么消费？

## A
**后端 route handler 持有密钥和工具、用 `streamText` 加 SSE 返回流；客户端 `useChat` 按消息的 `parts` 渲染并管理状态与停止。**

**服务端（`app/api/chat/route.ts`）：** 导出一个 `POST` 函数，只在服务器上运行。

```ts
import {
  convertToModelMessages, createUIMessageStreamResponse,
  streamText, toUIMessageStream, UIMessage,
} from 'ai';

export const maxDuration = 30; // 允许流式响应最长 30 秒

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();
  const result = streamText({
    model: 'anthropic/claude-sonnet-5.5',
    instructions: 'You are a helpful assistant.',
    messages: await convertToModelMessages(messages),
  });
  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
```

- `convertToModelMessages` 把前端 UI 消息（带 `parts`）转成模型消息。
- `createUIMessageStreamResponse` 把流变成 SSE 响应，帧格式是 AI SDK 的 data stream protocol。
- 模型走 AI Gateway，凭据在服务端，浏览器看不到；工具的 `execute`、数据库连接也只在这里。

**客户端（`'use client'`）：** `useChat` 来自 `@ai-sdk/react`，传 `DefaultChatTransport({ api: '/api/chat' })`。
- 返回 `messages`、`sendMessage({ text })`、`status`（`submitted` → `streaming` → `ready`，或 `error`）、`stop`。
- 每条消息有 `parts` 数组，按 `part.type` 渲染（`text`、工具调用、工具结果……），工具状态可画成卡片。
- `status !== 'ready'` 时禁用输入框；"停止"调 `stop()`，中止这次 fetch。

```mermaid
sequenceDiagram
  participant U as 用户
  participant C as useChat
  participant R as route handler
  participant M as 模型
  U->>C: sendMessage
  C->>R: POST /api/chat
  R->>M: streamText
  M-->>R: 生成片段
  R-->>C: SSE 帧
  C-->>U: 按 part 渲染
```

**可迁移：** 后端换 FastAPI 也行，按协议发 SSE 帧并设响应头 `x-vercel-ai-ui-message-stream: v1`。白板上先画这条链路，再补错误、停止、恢复。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/ai-sdk-ui/chatbot；https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol（2026-12-15 读）

</details>
