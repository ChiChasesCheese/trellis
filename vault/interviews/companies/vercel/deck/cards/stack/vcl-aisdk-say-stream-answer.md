---
id: vcl-aisdk-say-stream-answer
node: stack.ai-sdk
type: qa
step: 8
---
## Q
面试里被问"把模型的回答流式推到浏览器：协议、半截结构、取消和重连怎么做"，怎么答？

## A
**口述（6 点）：**
1. **协议：** SSE，一个分块的 HTTP 响应，每个事件是带 type 的 JSON 帧，以 `[DONE]` 结束。AI SDK 的帧有消息、步、文本块、工具输入输出、审批、错误、中止几类。
2. **解析：** 按行缓冲，处理半个帧；工具参数是边生成边推的不完整 JSON，只用于预览，`tool-input-available` 之后才能执行；文本块按 id 归位。
3. **步重试：** 发 `reset-step`，客户端清掉这一步已收部件，避免重复文本。
4. **取消：** 浏览器中止 fetch，服务端要把 abort 信号传到模型调用和工具，否则还在烧 token。
5. **重连：** 流同时写进 Redis，用聊天 id 和活动流 id 对应；刷新后 GET 恢复端点做完整重放。这种模式下"停止"要单独做 stop 端点，因为断开不再等于取消。
6. **链路：** 代理缓冲和空闲超时会卡住流，需要保活 ping、关闭响应缓冲、足够长的 `maxDuration`。

**追问：**
- **SSE 和 WebSocket？** 单向推送 SSE 够了，走普通 HTTP、自动重连、过代理容易；双向低延迟才用 WebSocket。
- **流到一半进程挂了？** Redis 副本只能重放已写入的；要接着生成，生成本身要在持久工作流里。
- **避免丢最后半个帧？** 以完整事件（空行分隔）为单位提交，半个留在缓冲区。
- **一个流两个文本块？** 靠 `id` 区分，别假设串行。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol；https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-resume-streams（2026-12-15 读）

</details>
