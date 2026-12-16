---
id: msd-agents-multi-surface-streaming
node: agents.multi-surface
type: qa
step: 3
---
## Q
**深挖 · 流式传输、断线续传、状态更新**｜多入口 agent

面试官：「回答要边生成边显示。网页断线了、手机切了网络、Slack 限制每秒一条消息，怎么保证用户既看到进展又不丢内容？」

## A
**结论。** 网络随时会断，所以核心把一次运行的输出写成带单调序号的事件流，先落库再推送；各入口订阅并按自己的节奏展示，断线凭最后序号补发。传输是"至少一次 + 按 `seq` 去重"，状态更新只是流里的一类事件。

```mermaid
flowchart TB
  RUN["持久运行"] -->|"追加 seq"| LOG[("会话事件日志")]
  LOG --> SSE["控制台 SSE"]
  LOG --> SLK["Slack 原生流"]
  LOG --> CLI["CLI 逐行打印"]
  SSE -->|"Last-Event-ID 续传"| LOG
```

- **事件。** `message_delta`、`status`（"正在查日志"）、`tool_call`、`approval_requested`、`message_done`、`error`，各带 `session_id`、`seq`、`ts`。日志按会话保留，既是续传来源也是审计记录。
- **续传。** `seq` 由核心分配；重连带最后序号，服务端补发 `seq > last` 再接实时流；客户端按 `seq` 去重，补发与实时重叠无妨；序号已被截断就返回"重新加载"，客户端拉会话快照。
- **控制台。** SSE，浏览器自动重连并在 `Last-Event-ID` 头带序号；取消等客户端指令走普通请求。
- **Slack 原生流（首选）。** `chat.startStream`（需 `channel`；线程里给 `thread_ts`；频道里还要 `recipient_user_id`、`recipient_team_id`）、`chat.appendStream`（`markdown_text` 或 `chunks`）、`chat.stopStream`（可附最终 `blocks`）。`chunks` 里的 `task_update` 有 `pending`、`in_progress`、`complete`、`error` 四态，对应"正在查日志"。限制：一条流总长最多 10 分钟（不是空闲超时，追加不续期），到时自动收尾、进行中的任务置 `error`，再追加返回 `message_not_in_streaming_state`；累计文字 12,000 字符，任务和块各 50。可能超限就 `stopStream` 后在同线程重开；预计超 10 分钟的改发 `chat.postMessage`。
- **Slack 速率。** `appendStream` 约 100+/分钟（Tier 4），`startStream`、`stopStream` 约 20+/分钟（Tier 2）；适配器合并增量到约每秒一次（60 次/分钟）。档位按应用按工作区计，大工作区里 `startStream` 的 20/分钟先被打满，所以排队，收到 429 按 `Retry-After` 退避，必要时退回 `chat.update`。
- **Slack 回退。** 无线程的频道消息、旧版应用用 `chat.update`（Tier 3，50+/分钟）改同一条消息，合并到每 2 秒一次；发新消息每频道约每秒 1 条。
- **CLI。** 逐行读 SSE 打印，断线从最后序号继续，不重复。
- **状态信号。** 每个工具调用开始和结束各发一次 `status`，超 10 秒无输出发心跳；控制台显示进度，Slack 用任务卡，CLI 在 TTY 单行刷新、非 TTY 每状态一行。
- **故障。** 慢客户端：订阅有缓冲上限，超出就断开让它走续传。代理缓冲 SSE：加 `Cache-Control: no-cache`、关中间层缓冲、每 15 秒发注释行保活。运行已结束才连上：从日志回放到 `message_done`，与实时流同一路径。

<details class="pt" markdown="1"><summary>出处</summary>

https://docs.slack.dev/reference/methods/chat.startStream 、chat.appendStream 、chat.stopStream（含速率档位、10 分钟总时长、12,000 字符与 50 个任务或块的限制）、https://docs.slack.dev/apis/web-api/rate-limits 、https://docs.slack.dev/reference/methods/chat.update（Tier 3），均 2026-12-15 读。事件日志加序号、合并节流的频率是本卡的设计选择。

</details>
