---
id: aie-log-structured-query
node: t03.retrieval-logs-metrics
type: qa
step: 1
tags: [实践]
---
## Q
**从日志和指标里检索 · 是结构化查询，不是相似度**｜实践 · 必会

告警说"/api/checkout 的 5xx 在 14:05 开始升高"。agent 要从日志里找原因。为什么不把日志都 embed 后做相似度检索？应该怎么查？

## A
**日志不是文档：** 一条日志是带字段的记录（时间、状态码、路由、部署、级别、消息）。你想问的是"这个时间窗、这个路由、状态码 ≥500 的有哪些"，**这是过滤和聚合，不是找意思相近的段落**。

**embedding 在日志上失效的原因：**
- 日志几乎全是同一个模板，换了数字和 ID；上百万条向量几乎重合，区分不出来；
- 要查的往往是确切的值（请求 ID、错误码、部署 ID），embedding 对这类精确标识不可靠；
- 时间窗和状态码是硬条件，相似度做不到"必须在 14:00–14:30"。

**做法：给 agent 一个带类型参数的查询工具，让它按字段过滤：**

| 参数 | 用途 |
|---|---|
| 时间窗 `since` / `until` | 以告警时刻为中心，前后各取一段 |
| 部署 ID | 问题是不是随某次发布出现 |
| 路由、状态码、级别 | 缩到相关的请求 |
| `limit` | 每次最多返回多少条 |

命令行里的例子（Vercel CLI 的写法，其他平台同理）：

```bash
# 假设现在是 15:30：取 14:00-14:30 的窗口（--since 90m 到 --until 60m）
vercel logs requests --environment production \
  --query 'httpStatus >= 500' --since 90m --until 60m --json \
  | jq 'select(.type == "request") | .data | {requestPath, requestId, timestamp}' \
  | jq -c 'select(.requestPath == "/api/checkout")'
# 同一窗口内的运行时错误信息（日志消息在 runtime 日志里）
vercel logs runtime --environment production --query 'level:error' --since 90m --until 60m
```

**注意两类记录是分开的：** 请求记录里有状态码和路径，**没有日志消息**；日志消息在运行时日志里。要看某个失败请求的报错，先从请求记录取 `requestId`，再用它去查运行时日志。agent 的工具要把这一步做成一个调用（或在 prompt 里写清这个顺序）。

**先聚合，再读原文：** 先问"这 30 分钟里 5xx 按路由、按部署各多少条"，只有一个路由、一个部署异常时，再读那个切片的原文。直接读原文，几万条会塞满 context。

**流程：** 告警 → 取时间窗 → 按路由和部署计数 → 缩到异常切片 → 看错误消息的汇总 → 取少数几条原文做核对。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Debugging production 500 errors》（vercel.com/docs/observability/debug-production-errors.md，2026-12-15 读：用 `vercel logs requests` 过滤状态码，请求记录不含日志消息、需用 requestId 查运行时日志）、《vercel logs》（vercel.com/docs/cli/logs.md，2026-12-15 读：`--query` 的 KQL 子集、`--since`、`--until`、`--json`；`--json` 每行是 `{type, data}`，所以先 `select(.type == "request")` 再取 `.data`）；embedding 不适合日志的理由为推理

</details>
