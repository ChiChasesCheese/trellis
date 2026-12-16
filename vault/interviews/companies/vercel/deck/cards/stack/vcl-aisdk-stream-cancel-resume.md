---
id: vcl-aisdk-stream-cancel-resume
node: stack.ai-sdk
type: qa
step: 5
---
## Q
聊天界面里用户点"停止"或刷新页面时，AI SDK 的流会怎样？怎么做到刷新后接着看？

## A
**默认停止 = 断开连接，后端是否真取消取决于你有没有把中止信号传下去；开了可恢复流则相反，断开不取消生成，"停止"要另做 stop 端点。**

**默认：** `useChat` 的 `stop()` 让浏览器中止这次 fetch，避免消耗不必要资源。SDK 层面只断客户端连接；后端生成是否取消，取决于服务端是否把中止信号传给模型调用和工具，没传就照样烧 token。

**可恢复流（resumable stream）：**
- 开了之后关标签页、刷新、`stop()` 都只算断开，**不取消**底层生成。所以停止要另做 stop 端点：保存已有部分回答、取消进行中的工作、清掉活动流标识。
- SDK 提供：`useChat` 的 `resume` 选项（挂载时对 `/api/chat/[id]/stream` 发 GET 看有无活动流）、`consumeSseStream` 回调、自动恢复请求。
- 自备：聊天与活动流 id 的存储；Redis 存 UIMessage 流（配 `resumable-stream` 包）；POST 创建流、GET 恢复流两个端点。
- 默认把恢复的流当"完整重放"：收到第一个 `start` 帧时清掉被打断的那条回复再重建，避免文本重复。恢复端点只发剩余片段时设 `resumeStreamIsReplay: false`。刷新会丢客户端流式状态，所以刷新后必须完整重放。
- 页面切后台再回来、流被网络断开打断时，hook 也自动重连。

```mermaid
flowchart TD
  A["POST 创建流"] --> B["生成并写入 Redis"]
  B --> C["浏览器收流"]
  C -->|"刷新或断网"| D["GET 恢复端点"]
  D --> E["完整重放"]
  E --> C
  C -->|"点停止"| F["stop 端点"]
  F --> G["存部分回答并取消"]
```

**与持久执行：** 这种恢复靠 Redis 里的流副本，生成进程挂了不会自己恢复；要生成也扛崩溃，生成须跑在持久工作流里，客户端再从流里续接。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/ai-sdk-ui/chatbot；https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-resume-streams（2026-12-15 读）

</details>
