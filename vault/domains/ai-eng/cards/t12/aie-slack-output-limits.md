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
**用原生流式消息发回答，但一条流最长 10 分钟、总文字 12,000 字符，长回答到时前 stop 再开新流；更新要合并、遇 429 按 `Retry-After` 暂停；图表和表格作线程里的后续消息单独发。** 流式三件套：`chat.startStream` → `chat.appendStream` → `chat.stopStream`。

| 约束 | 数值 | 后果与对策 |
|---|---|---|
| 一条流总时长 | **最多 10 分钟**，从 start 起算，append 不续时 | 到时 Slack 自动收尾，未完成的任务标 error；再 append 报 `message_not_in_streaming_state`。到时前 stop，**同一线程开新流** |
| Markdown 文本总量 | **12,000 字符**，整条流累计 | 超出那次调用返回 `msg_too_long`；超长就拆成几条流 |
| 任务卡（`task_update`） | 每条消息 **50 个**不同 id | 超出的丢弃并警告；更新已有任务仍有效 |
| blocks | chunks 里最多 50 个，`stopStream` 里再 50 个 | 超出丢弃 |
| 不能混用 | `markdown_text` 与 `chunks` | 返回 `streaming_mode_mismatch` |
| 谁能 append 和 stop | 只有发起的应用 | 其他应用得 `message_not_owned_by_app` |
| 链接和媒体展开 | 流式消息里关闭 | 链接不自动变卡片 |

**chunks 类型：** `markdown_text`、`task_update`（任务卡，状态 `pending`、`in_progress`、`complete`、`error`，可带 `details`、`output`、`sources`）、`plan_update`（计划标题）、`blocks`。

**频率限制：** Web API 按"方法 × 工作区 × 应用"分档限频：`startStream` Tier 2（每分钟 20+ 次），`appendStream` Tier 4（100+ 次），`chat.update` Tier 3（50+ 次）。超限返回 **HTTP 429 和 `Retry-After`**（秒），只有该方法在该工作区受限。每个频道**每秒不超过一条消息**，短时突发可容忍，持续超限被限速。设计：
- 把 delta **合并后再 append**（每 300–1000 毫秒一次），不要每个 token 一次；
- 不支持流时用 `chat.update` 反复改同一条消息，约每 2 秒一次（单个运行约每分钟 30 次）。**50+ 次/分钟是每工作区、每应用、每方法共享的**，同时跑 5 个运行就超了：给整个工作区设全局预算（如合计每分钟 40 次 `chat.update`），按运行数分摊并排队；
- 收到 429 就按 `Retry-After` 暂停。

**"正在处理"状态：** 开流前用 `assistant.threads.setStatus`（如"正在读日志…"），**两分钟内没发消息自动清除**，回复发出后也清掉；文档指出它正被 `agents.sessions.setStatus` 取代。

**主消息简短**（结论和关键证据）；图表、日志表、PR diff 作**后续独立消息**发在线程里。

<details class="pt" markdown="1"><summary>出处</summary>

Slack 文档《chat.startStream》《chat.appendStream》《chat.stopStream》（docs.slack.dev/reference/methods，2026-12-15 读：10 分钟总时长、12,000 字符、50 个任务与 blocks、各类错误、chunks 类型、Tier 2 与 Tier 4）；《chat.update》（Tier 3）；《Rate limits》（docs.slack.dev/apis/web-api/rate-limits，2026-12-15 读：429 与 Retry-After、每频道每秒一条）；《assistant.threads.setStatus》（两分钟超时）；vercel.com/docs/agent/chat/slack.md（Response behavior：简短回复、长结果拆分、图表与日志表作为单独消息）

</details>
