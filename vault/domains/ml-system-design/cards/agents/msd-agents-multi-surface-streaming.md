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
**一句话。** 核心把一次运行产生的所有输出写成带单调序号的事件流（先落库，再推送）；每个入口订阅这条流并按自己的节奏展示；客户端断线后凭最后收到的序号请求补发，所以传输是"至少一次 + 按序号去重"；状态更新是事件流里的一类事件，不是另外的通道。

```mermaid
flowchart TB
  RUN["持久运行"] -->|"追加 seq"| LOG[("会话事件日志")]
  LOG --> SSE["控制台 SSE"]
  LOG --> SLK["Slack 原生流"]
  LOG --> CLI["CLI 逐行打印"]
  SSE -->|"Last-Event-ID 续传"| LOG
```

**事件。** `message_delta`（文字增量）、`status`（"正在查日志"）、`tool_call`、`approval_requested`、`message_done`、`error`。每条带 `session_id`、`seq`、`ts`。先写日志再推送，所以推送失败也不丢；日志按会话保留，既是续传的来源也是审计记录。

**各入口的传输。**
- **控制台：** SSE（服务器单向推送的 HTTP 长连接，浏览器自带自动重连，重连时在 `Last-Event-ID` 头里带上最后序号）足够；需要客户端到服务端的实时指令（取消）时另走普通请求。
- **Slack：原生流式是首选。** Slack 提供三个流式方法：`chat.startStream`（开一条流式消息，需要 `channel`，线程里回复要给 `thread_ts`，在频道里还要给 `recipient_user_id` 和 `recipient_team_id`）、`chat.appendStream`（追加 `markdown_text` 或 `chunks`）、`chat.stopStream`（结束，可附最终 `blocks`）。`chunks` 里可以放 `task_update`（带 `pending`、`in_progress`、`complete`、`error` 四种状态的任务卡，正好对应"正在查日志"这类状态）和 `plan_update`。限制：一条流从开始起最长 10 分钟，这是总时长而不是空闲超时，追加不会续期；到时 Slack 会自动收尾，仍在进行的任务被置为 `error`，之后再调追加或结束会返回 `message_not_in_streaming_state`；整条流累计的文字最多 12,000 字符，任务最多 50 个，块最多 50 个。回答可能超限时的做法：对当前流调 `chat.stopStream`，在同一线程再 `chat.startStream` 开一条新的；预计超过 10 分钟的任务，改用 `chat.postMessage` 发普通消息。速率：`chat.appendStream` 约 100 次以上每分钟（Tier 4），`chat.startStream` 和 `chat.stopStream` 约 20 次以上每分钟（Tier 2），所以适配器把文字增量合并，约每秒追加一次（60 次/分钟，低于 100）。这些档位通常按应用、按工作区计：一个大工作区里同时开很多条流，`startStream` 的 20 次/分钟会先被打满，所以适配器要排队，收到 429 就按 `Retry-After` 退避，必要时退回 `chat.update`。
- **Slack 的回退：** 不支持流式的上下文（没有线程的普通频道消息、旧版应用）用 `chat.update` 反复改同一条消息（Tier 3，每分钟 50 次以上），合并到每 2 秒一次（30 次/分钟，低于 50）；发新消息则每个频道约每秒 1 条。
- **CLI：** 逐行读 SSE，写到标准输出；断线自动重连并从最后序号继续，不重复打印。

**断线续传的要点。**
1. 序号由核心分配，单调递增，客户端只需记最后一个。
2. 重连请求带上它，服务端从日志里补发 `seq > last`，再接上实时流。
3. 若请求的序号已经被截断（日志只保留一段），返回"需要重新加载完整会话"，客户端拉整个会话快照。
4. 客户端用 `seq` 去重，所以补发和实时流重叠也没关系。

**状态更新。** 长任务（几分钟）要持续有信号：每个工具调用开始和结束各发一次 `status`；超过 10 秒没有输出就发心跳；任务完成发 `message_done`。控制台显示进度，Slack 用 `task_update` 任务卡（回退时更新同一条消息的状态行），CLI 在 TTY 上显示单行刷新、非 TTY 时每个状态一行。

**故障与处理。**
- **慢客户端：** 每个订阅有缓冲上限，超出就断开让它走续传，不拖慢运行。
- **代理缓冲 SSE：** 响应加 `Cache-Control: no-cache`、关闭中间层的缓冲，每 15 秒发注释行保活。
- **运行已结束才连上：** 订阅直接从日志回放到 `message_done`，和实时流同一套代码路径。

<details class="pt" markdown="1"><summary>出处</summary>

https://docs.slack.dev/reference/methods/chat.startStream 、chat.appendStream 、chat.stopStream（含速率档位、10 分钟总时长、12,000 字符与 50 个任务或块的限制）、https://docs.slack.dev/apis/web-api/rate-limits 、https://docs.slack.dev/reference/methods/chat.update（Tier 3），均 2026-12-15 读。事件日志加序号、合并节流的频率是本卡的设计选择。

</details>
