---
id: vcl-obs-cli-agent
node: platform.observability
type: qa
step: 2
---
## Q
一个 agent 怎么通过 Vercel CLI 读日志、指标、告警和做请求追踪？输出为什么要机器可读？CLI 和 MCP 各是什么？

## A
**CLI 的 `--json` 命令读日志、指标、告警和请求追踪，调用方是 agent 或脚本，要稳定字段和退出码。**

**为 agent 准备的命令（多数支持 JSON）：**

| 要做的事 | 命令 |
|---|---|
| 取 5xx 请求记录 | `vercel logs requests --environment production --query 'httpStatus >= 500' --json --since 1h` |
| 读运行时错误消息 | `vercel logs --environment production --query 'level:error' --since 1h` |
| 取某个请求的日志 | `vercel logs --query 'requestId:"..."' --since ...` |
| 追踪一个请求 | `vercel curl --trace --json /api/hello`（自动带上保护绕过令牌，适合受部署保护的预览） |
| 发现和查询指标 | `vercel metrics schema` 先列出，再 `vercel metrics <名> --since 24h --group-by <维度>` |
| 看告警和 AI 调查摘要 | `vercel alerts`、`vercel alerts --ai`、`vercel alerts inspect` |
| 管监控规则 | `vercel monitors add --body ./monitor.json` |
| 对比部署、二分 | `vercel list`、`vercel inspect <部署> --logs`、`vercel bisect --good ... --bad ... --path ...` |
| 查文档与知识库 | `npx vercel@latest docs search "<词>"`、`kb search`（不需要登录） |

**查询语言：** `--query` 是 KQL 子集：`field:value`、`field:(a OR b)`、`field:*`、`!=`、请求记录数值字段的 `>`、`>=`，以及 `AND`、`OR`、`NOT`。运行时日志里不带字段的词是对消息的不区分大小写搜索。整条查询用单引号包起来，含空格或冒号的值用双引号。

**两个边界：**
- `vercel logs requests` 的请求记录有状态码、没日志消息；`vercel logs` 的运行时日志有消息、不带状态码和时长（控制台运行时日志页则把 `status` 作可搜字段）。查失败请求的消息：先从请求记录取 `requestId`，再按它查运行时日志。
- `vercel logs` 默认最近 100 条、最近 30 分钟，有界、不流式；实时跟随用控制台 Live 模式。`requestId` 查询也受窗口限制，早于 30 分钟要加 `--since`。

**为什么机器可读：** 不给人看表格和彩色输出；交互式 TTY 的进度提示和确认提问，非交互环境要换成参数和明确错误。

**两种 MCP 别混：**
- **Vercel MCP（`https://mcp.vercel.com`）：** 官方远程 MCP 服务器，OAuth 登录，所有计划可用，能搜文档、管项目和部署、分析部署日志、查访客数据。
- **MCP Observability：** 监控你部署在 Vercel 上的 MCP 服务器（工具调用量、失败原因、延迟），靠 OpenTelemetry 的 MCP `SERVER` 跨度；项目级功能，不是"让 agent 读 Vercel 日志的 MCP"。

**权限：** Vercel Agent 读数据自动批准，改资源要先批准计划；自己搭 agent 也只给只读令牌。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/observability；https://vercel.com/docs/cli/logs；https://vercel.com/docs/cli/metrics；https://vercel.com/docs/cli/curl；https://vercel.com/docs/cli/alerts；https://vercel.com/docs/observability/debug-production-errors；https://vercel.com/docs/agent-resources/vercel-mcp；https://vercel.com/docs/observability/mcp（2026-12-15 读）。"自动批准"一项以 https://vercel.com/docs/agent/chat/permissions 为准。

</details>
