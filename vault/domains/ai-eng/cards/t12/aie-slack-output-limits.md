---
id: aie-slack-output-limits
node: t12.slack
type: qa
step: 3
tags: [实践]
---
## Q
**Slack 里怎么发 agent 的回答 · 流式、限额、拆分、频率**｜实践 · 必会

agent 的回答有几千字，还有一张图表和一个日志表。Slack 的流式接口有什么限制？消息更新太快会怎样？长结果、图表和表格怎么发？

## A
**Slack 原生的流式三件套：** `chat.startStream`（开一条流式消息）→ `chat.appendStream`（追加）→ `chat.stopStream`（结束）。

| 约束 | 数值 | 后果与对策 |
|---|---|---|
| 一条流的总时长 | **最多 10 分钟**，从 start 起算，append 不续时 | 到时 Slack 自动收尾，未完成的任务标为 error；之后再 append 报 `message_not_in_streaming_state`。长回答要在到时前 stop，**再在同一线程开一条新流** |
| Markdown 文本总量 | **12,000 字符**，是整条流累计，不是每次调用 | 超出的那次调用返回 `msg_too_long`；回答超长就拆成几条流 |
| 任务卡（`task_update`） | 每条消息 **50 个**不同 id | 超出的被丢弃并返回警告；更新已有任务仍有效 |
| blocks | 通过 chunks 最多 50 个，`stopStream` 里再多 50 个 | 超出被丢弃 |
| 不能混用 | `markdown_text` 与 `chunks` 不能在同一条流里混用 | 返回 `streaming_mode_mismatch` |
| 只有发起的应用能 append 和 stop | | 其他应用得到 `message_not_owned_by_app` |
| 链接和媒体展开 | 流式消息里关闭 | 链接不会自动变成卡片 |

**chunks 的类型：** `markdown_text`（文字）、`task_update`（任务卡，状态 `pending`、`in_progress`、`complete`、`error`，可带 `details`、`output`、`sources`）、`plan_update`（计划标题）、`blocks`。用任务卡把"读了日志、跑了测试"显示成一个个带状态的卡片，比一行行文字更易读。

**频率限制：** Web API 按"方法 × 工作区 × 应用"限频，分档：`startStream` 是 Tier 2（每分钟 20+ 次），`appendStream` 是 Tier 4（每分钟 100+ 次），`chat.update` 是 Tier 3（每分钟 50+ 次）。超限返回 **HTTP 429 和 `Retry-After`**（秒数），要等够再重试，只有这个方法在这个工作区受限。一般建议每个频道**每秒发不超过一条消息**，短时间突发可以容忍，持续超限会被限速。设计上：

- 把 delta **合并后再 append**（例如每 300–1000 毫秒一次），不要每个 token 一次；
- 不支持流的场景用 `chat.update` 反复改同一条消息，合并到每 2 秒一次左右（单个运行约每分钟 30 次）。**但 50+ 次/分钟是每个工作区、每个应用、每个方法共享的**，同时跑 5 个运行就已经超了：要给整个工作区设一个全局预算（例如所有运行合计每分钟 40 次 `chat.update`），按运行数分摊并排队，不是每个运行各自限速；
- 收到 429 就按 `Retry-After` 暂停，不要继续发。

**"正在处理"状态：** 开流之前，用 `assistant.threads.setStatus` 设一个状态（如"正在读日志…"），**两分钟内没发消息会自动清除**，回复发出后也会被清掉；文档指出它正被新的 `agents.sessions.setStatus` 取代。

**什么放主消息，什么单独发：** 主消息简短，直接给结论和关键证据；长结果拆成几条；图表、日志表、PR diff 视图作为**后续的独立消息**发在线程里，而不是塞进主消息。

<details class="pt" markdown="1"><summary>出处</summary>

Slack 文档《chat.startStream》《chat.appendStream》《chat.stopStream》（docs.slack.dev/reference/methods，2026-12-15 读：10 分钟总时长、12,000 字符、50 个任务与 blocks、各类错误、chunks 类型、Tier 2 与 Tier 4）；《chat.update》（Tier 3）；《Rate limits》（docs.slack.dev/apis/web-api/rate-limits，2026-12-15 读：429 与 Retry-After、每频道每秒一条）；《assistant.threads.setStatus》（两分钟超时）；vercel.com/docs/agent/chat/slack.md（Response behavior：简短回复、长结果拆分、图表与日志表作为单独消息）

</details>
