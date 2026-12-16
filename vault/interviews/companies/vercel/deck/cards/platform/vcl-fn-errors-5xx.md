---
id: vcl-fn-errors-5xx
node: platform.functions
type: qa
step: 4
---
## Q
Vercel Function 返回 500、502、503、504 各是什么意思？每个在日志里怎么出现，怎么区分是应用的错还是平台或上游的错？

## A
**Vercel 的口径：500 多是你的代码，502 是没有响应或网关到上游的问题，503 是并发限制，504 是超时；先按路由和部署聚合，看错误从哪里开始。**

| 错误码 | 状态码 | 含义 | 常见原因 | 先看什么 |
|---|---|---|---|---|
| `FUNCTION_INVOCATION_TIMEOUT` | 504 | 到最大时长还没响应 | 上游 API 或数据库卡住；某分支从不返回；真需要更久 | 运行时日志按路由和 504 过滤，持续时间对比上限 |
| `FUNCTION_INVOCATION_FAILED` | 500 | 调用失败 | 进程崩溃；Node.js 或 Bun 未处理的 rejection 或未捕获异常 | 应用日志堆栈 |
| `NO_RESPONSE_FROM_FUNCTION` | 502 | 调用结束但没有响应 | 全局未捕获异常；新部署的语法错误；缺 return | 实时日志，复现时页面保持开着 |
| `FUNCTION_THROTTLED` | 503 | 超过并发执行上限 | 请求突增；上游变慢使同时在跑的更多 | 并发指标、上游延迟 |
| `FUNCTION_RESPONSE_PAYLOAD_TOO_LARGE` | 500 | 非流式响应超 4.5 MB | 一次返回大数据 | 响应大小 |
| `DEPLOYMENT_NOT_FOUND` | 404 | 部署不存在 | URL 写错或部署被删 | 部署列表 |
| `DNS_HOSTNAME_NOT_FOUND` | 502 | 外部 rewrite 目标 NXDOMAIN | 主机名拼错或域名过期 | rewrite 配置 |

```mermaid
flowchart TD
  B{"5xx：按路由<br/>和部署聚合"} -- "只在<br/>新部署后" --> C["部署问题"]
  B -- "时长<br/>贴近上限" --> D["超时<br/>504"]
  B -- "有堆栈" --> E["应用<br/>异常 500"]
  B -- "502<br/>或 503" --> F["网关、<br/>并发、<br/>上游"]
```

**区分：**
1. **起点：** 只在某次部署后出现是代码或配置（例：新部署后某变量 `undefined` 崩溃，表现为只在新部署出现的 500）；跨部署且随流量是容量或上游。
2. **持续时间：** 集中在上限附近（默认 300 秒、最大 800）是超时；整体右移是上游变慢；只有首个请求慢是冷启动。
3. **错误类别：** 有堆栈是应用异常；连接被拒或超时是上游或连接耗尽（数据库连接被大量并发实例占满）。
4. **OOM：** 运行时停掉函数并返回 5xx。运行时日志按路由找内存上限错误；Observability > Functions > 路由 > Advanced metrics 看 Memory Usage；Observability Plus 可查 Peak Memory P99，持续到内存上限 80% 到 90% 有风险。低流量路由的孤立崩溃可能不触发告警，不能靠"没告警"断定没有 OOM。内存上限 Hobby 2 GB，Pro 和 Enterprise 最大 4 GB。
5. **上游：** Observability 的 External APIs 视图给每个主机名的请求数、错误率、p75 时长（排序过滤需 Observability Plus）。

**缓解 503：** Vercel Firewall 或限流挡多余流量；CDN 缓存和 ISR 减少调用；给每个函数设 `maxDuration`，让卡住的调用结束而不是占并发；确认上游随流量能扩。官方也说极少数 503 是基础设施在异常负载下自我保护。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/errors/FUNCTION_INVOCATION_TIMEOUT；https://vercel.com/docs/errors/FUNCTION_INVOCATION_FAILED；https://vercel.com/docs/errors/NO_RESPONSE_FROM_FUNCTION；https://vercel.com/docs/errors/FUNCTION_THROTTLED；https://vercel.com/docs/functions/limitations；https://vercel.com/docs/observability/observability-plus（2026-12-15 读）。OOM 一段出自 https://vercel.com/docs/functions/configuring-functions/memory（Detecting OOM failures）。

</details>
