---
id: aie-ui-stream-cancel-resume
node: t12.streaming
type: qa
step: 4
tags: [实践]
---
## Q
**流式 · 取消要传到模型调用，断线后要能接着读**｜实践 · 必会

用户点了"停止"，后台模型还在为已经没人看的回答计费。用户刷新页面，一个跑了 2 分钟的回答就丢了。这两件事怎么处理？为什么"关页面"和"点停止"必须区分？

## A
**取消（没有续传时）：** 点停止，客户端中止这次 fetch；服务端检测到连接断开，把中止信号传给模型调用（HTTP 请求的 abort signal），模型调用被取消，**不再为没人读的 token 付费**，工具调用也要能被中止。AI SDK 的 `useChat` 的 `stop()` 就是这个行为。

**续传（长任务要能断线重连）：** 一个跑几分钟的 agent 回答，用户刷新、切网络都不该让它丢。机制：
1. **生成和连接分开：** 服务端把流写进一个**可重放的存储**（文档里是 Redis，配合 `resumable-stream` 包），每个对话记一个 `activeStreamId`；
2. **重连：** 客户端开启 `resume`，页面加载时发 `GET /api/chat/[id]/stream`；没有活跃的流就回 **204**，有就从存储里把这条流**重放**；
3. **全量重放（replay：把存储里的整条流重新发一遍）：** 默认把重连当成完整重放，客户端在收到第一个 `start` 帧时清掉被打断的那条回复，再用重放内容重建，避免文字重复；如果续传端点只发剩余片段，要设 `resumeStreamIsReplay: false`。**页面刷新后一律用完整重放**：刷新不保留正在进行的文字块和推理块的状态，只有同一个页面实例里的断线重连才能接着已有的状态往下续；
4. 流结束时清掉 `activeStreamId`。

```mermaid
%%{init: {'sequence': {'actorMargin': 16, 'width': 104, 'messageMargin': 28}}}%%
sequenceDiagram
  autonumber
  participant B as Browser
  participant S as Server
  participant R as Redis
  B->>S: POST message
  S->>R: write stream
  S-->>B: frames
  B--xS: tab closed
  B->>S: GET stream
  S->>R: replay
  R-->>B: frames
```

1. 发消息；2. 服务端把流写进存储；3. 正常推流；4. 标签页关了，连接断开，但**生成不停**；5. 用户回来，`GET` 同一条流；6. 从存储重放。

**关键区分：续传开启后，客户端中止只是"断线"，不是"取消"。** 关页面、刷新、`stop()` 都只是关掉当前 HTTP 连接，背后的生成继续跑。想让"停止"按钮真的停：
- 单独做一个 **stop 端点**：由用户**明确点击**才调用；它保存已生成的部分回复、取消正在干活的东西（模型请求、后台任务、工作流）、清掉 `activeStreamId`；
- 清除前核对 `activeStreamId` 仍是这条流，避免迟到的停止请求误伤刚开始的新流；
- 路由切换时的清理代码**不要**调用 stop 端点：那是断线，不是停止；
- 停止后不要自动重连，直到用户发新消息。

**SSE 自带的重连：** 浏览器的 `EventSource` 断线后自动重连，请求头里带 `Last-Event-ID`；服务端必须保留一段事件才补得上（每帧要有单调的 `id`）。服务端回 **204** 可以告诉浏览器别再重连。

**别做：** 把续传和取消混为一谈；或者用服务器内存存流（重连落到另一台机器就没了）。

<details class="pt" markdown="1"><summary>出处</summary>

AI SDK 文档《Chatbot Resume Streams》（ai-sdk.dev/docs/ai-sdk-ui/chatbot-resume-streams，2026-12-15 读：activeStreamId、GET 204、全量重放与 resumeStreamIsReplay、stop 端点与"客户端中止是断线"）；AI SDK 文档《Chatbot》的 stop 一节；WHATWG HTML 标准 §9.2（Last-Event-ID、204 停止重连）

</details>
