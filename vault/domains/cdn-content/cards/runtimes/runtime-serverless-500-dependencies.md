---
id: runtime-serverless-500-dependencies
node: runtimes
type: qa
---
## Q
A serverless route returns 5xx but the function code looks fine. How do upstream failures, connection exhaustion, a bad deployment and platform throttling show up?

## A
A serverless route fails although the function code looks fine. Check these four:

| Cause | Signature | Separating evidence |
|---|---|---|
| Failing upstream or external API | `ETIMEDOUT`, `ECONNRESET`, upstream 5xx or 429 naming a host | Failure rate per external host; durations cluster near that host's timeout |
| Database connection exhaustion | `too many clients already` (PostgreSQL default limit is 100 connections) | Errors rise with concurrent instances; instances × connections per instance exceeds the limit |
| Bad deployment or missing environment variable | `undefined`, "cannot find module", crash at startup; starts exactly at deploy time | 100% failure on affected routes; the previous deployment is healthy |
| Platform throttling or incident | 503 throttled; errors across unrelated routes and projects | Concurrency graph at its limit, or the provider's status page shows an incident |

Example platform codes (Vercel): `FUNCTION_INVOCATION_FAILED` 500 (runtime crash, unhandled rejection), `NO_RESPONSE_FROM_FUNCTION` 502, `FUNCTION_THROTTLED` 503 (concurrency limit, often a slow upstream holding many invocations), `FUNCTION_INVOCATION_TIMEOUT` 504.

## Q zh
serverless 路由报 5xx，但函数代码看起来没问题。上游失败、连接耗尽、坏部署和平台限流各是什么样？

## A zh
检查这四类：

| 原因 | 指纹 | 区分的证据 |
|---|---|---|
| 上游或外部 API 失败 | `ETIMEDOUT`、`ECONNRESET`、点名某个主机的上游 5xx 或 429 | 按外部主机的失败率；耗时集中在该主机的超时值附近 |
| 数据库连接耗尽 | `too many clients already`（PostgreSQL 默认上限 100 个连接） | 错误随并发实例数上升；实例数 × 每实例连接数超过上限 |
| 坏部署或缺环境变量 | `undefined`、"cannot find module"、启动即崩溃；恰好从部署时刻开始 | 受影响路由 100% 失败；上一个部署是健康的 |
| 平台限流或故障 | 503 限流；无关的路由和项目一起报错 | 并发曲线贴着上限，或供应商状态页有事件 |

平台错误码举例（Vercel）：`FUNCTION_INVOCATION_FAILED` 500（运行时崩溃、未处理的 rejection）、`NO_RESPONSE_FROM_FUNCTION` 502、`FUNCTION_THROTTLED` 503（并发上限，常因慢上游占住大量调用）、`FUNCTION_INVOCATION_TIMEOUT` 504。

<details class="pt" markdown="1"><summary>出处</summary>

RFC 9110 §15.6（500、502、503、504 的语义；rfc-editor.org/rfc/rfc9110，2026-12-15 读）；Node.js 文档 System Errors（nodejs.org/api/errors.html）；PostgreSQL 文档 max_connections（postgresql.org/docs/current/runtime-config-connection.html）；Vercel 文档的四个错误码页：https://vercel.com/docs/errors/FUNCTION_INVOCATION_TIMEOUT 、…/FUNCTION_INVOCATION_FAILED 、…/NO_RESPONSE_FROM_FUNCTION 、…/FUNCTION_THROTTLED（2026-12-15 读）。

</details>
