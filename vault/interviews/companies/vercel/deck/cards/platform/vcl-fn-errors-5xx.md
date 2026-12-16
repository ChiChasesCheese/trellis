---
id: vcl-fn-errors-5xx
node: platform.functions
type: qa
step: 4
---
## Q
Vercel Function 返回 500、502、503、504 各是什么意思？每个在日志里怎么出现，怎么区分是应用的错还是平台或上游的错？

## A
| 错误码 | 状态码 | 含义 | 常见原因 | 先看什么 |
|---|---|---|---|---|
| `FUNCTION_INVOCATION_TIMEOUT` | 504 | 到最大时长还没响应 | 上游 API 或数据库调用卡住；处理函数有分支从不返回；真的需要更久 | 运行时日志按路由和 504 过滤，对比持续时间与该函数的上限 |
| `FUNCTION_INVOCATION_FAILED` | 500 | 调用失败 | 运行时进程崩溃；Node.js 或 Bun 抛出未处理的 rejection 或未捕获异常 | 应用日志里的堆栈 |
| `NO_RESPONSE_FROM_FUNCTION` | 502 | 调用结束但没有响应 | 全局未捕获异常或 rejection；新部署带入语法错误；缺少 return | 实时日志，复现错误时那个页面要保持开着 |
| `FUNCTION_THROTTLED` | 503 | 超过并发执行上限 | 请求突增；上游变慢使每次调用更久、同时在跑的更多 | 并发相关指标、上游延迟 |
| `FUNCTION_RESPONSE_PAYLOAD_TOO_LARGE` | 500 | 响应超 4.5 MB（非流式） | 一次返回大数据 | 响应大小 |
| `DEPLOYMENT_NOT_FOUND` | 404 | 部署不存在 | URL 写错或部署被删 | 部署列表 |
| `DNS_HOSTNAME_NOT_FOUND` | 502 | 外部 rewrite 目标 NXDOMAIN | 目标主机名拼错或域名过期 | rewrite 配置 |

```mermaid
flowchart TB
  A["出现 5xx"] --> B{"按路由和部署聚合"}
  B -- "只在新部署之后" --> C["部署问题"]
  B -- "持续时间贴近上限" --> D["超时 504"]
  B -- "有堆栈" --> E["应用异常 500"]
  B -- "502 或 503" --> F["网关、并发、上游"]
```

**怎么区分：**
1. **按路由和部署聚合，看起点。** 只在一次部署之后出现是代码或配置问题；跨部署都有、与流量相关是容量或上游。
2. **看持续时间分布。** 集中在上限附近（300 秒默认、800 秒最大）是超时；整体右移是上游变慢；个别请求慢且是首个请求是冷启动。
3. **看错误类别。** 有堆栈是应用异常；连接被拒或超时是上游或连接耗尽（数据库连接被很多并发实例占满）。**内存不足（OOM）：** 运行时会停掉函数，请求返回 5xx。确认方法：运行时日志按路由过滤，在失败请求里找内存上限错误；Observability > Functions > 选路由 > Advanced metrics 看 Memory Usage；有 Observability Plus 时可查询函数调用的 Peak Memory，聚合选 P99，持续到达函数内存上限的 80% 到 90% 就有风险。注意：低流量路由上孤立的崩溃可能触发不了错误异常告警，所以不能靠"没告警"断定没有 OOM。内存上限 Hobby 2 GB，Pro 和 Enterprise 最大 4 GB。
4. **看上游。** Observability 的 External APIs 视图有每个主机名的请求数、错误率、p75 时长（排序和过滤需 Observability Plus）。
5. **缺变量或配置：** 新部署后某个变量为 `undefined` 导致的崩溃，会表现为 500 且只在新部署出现。

**Vercel 的口径：** 500 多是你的代码（`FUNCTION_INVOCATION_FAILED`）；502 指向没有响应或网关到上游的问题；503 `FUNCTION_THROTTLED` 是并发限制，官方也说极少数情况下是基础设施在异常负载下自我保护。

**缓解 503：** 先用 Vercel Firewall 或限流挡掉多余流量，用 CDN 缓存和 ISR 减少调用，给每个函数设 `maxDuration` 让卡住的调用结束而不是占着并发，确认上游随流量能扩。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/errors/FUNCTION_INVOCATION_TIMEOUT；https://vercel.com/docs/errors/FUNCTION_INVOCATION_FAILED；https://vercel.com/docs/errors/NO_RESPONSE_FROM_FUNCTION；https://vercel.com/docs/errors/FUNCTION_THROTTLED；https://vercel.com/docs/functions/limitations；https://vercel.com/docs/observability/observability-plus（2026-12-15 读）。OOM 一段出自 https://vercel.com/docs/functions/configuring-functions/memory（Detecting OOM failures）。

</details>
