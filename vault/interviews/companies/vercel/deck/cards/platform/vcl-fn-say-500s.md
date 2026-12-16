---
id: vcl-fn-say-500s
node: platform.functions
type: qa
step: 10
---
## Q
面试里被问"一个 serverless web 应用返回 500，可能的原因有哪些，怎么区分"，用 Vercel 的情形怎么答？

## A
**口述顺序：**
1. **先分状态码：** 500 多是你自己的代码（`FUNCTION_INVOCATION_FAILED`：崩溃或未处理的异常）；502 是没有响应（`NO_RESPONSE_FROM_FUNCTION`）或网关到上游的问题；503 是并发超限（`FUNCTION_THROTTLED`）；504 是超时（`FUNCTION_INVOCATION_TIMEOUT`，到了最大时长）。
2. **按路由和部署聚合：** `vercel logs requests --environment production --query 'httpStatus:500' --json --since 1h` 看集中在哪条路由；再 `vercel logs ... --query 'level:error'` 读运行时错误消息（请求记录不含日志消息）。
3. **对齐部署：** 错误从哪个部署的 `PROMOTED` 时间开始；`vercel list`、`vercel inspect`。无法确定时 `vercel bisect` 在两个部署之间二分。
4. **看持续时间分布：** 贴近上限（300 或 800 秒）是超时；整体右移是上游变慢；仅首个请求慢是冷启动。
5. **看上游和资源：** External APIs 的错误率与延迟，数据库连接是否被大量并发实例耗尽，缺失的环境变量；内存不足时运行时停掉函数并返回 5xx，看 Advanced metrics 的 Memory Usage 和 P99 Peak Memory（持续 80% 到 90% 有风险），孤立的 OOM 崩溃可能不触发错误异常告警。
6. **先止血再修复：** 严重时回滚到上一个部署，验证再去修；回滚没效果说明不是这次代码。

```mermaid
flowchart TB
  A["500 或 5xx"] --> B{"状态码"}
  B -- "500" --> C["应用异常，看堆栈"]
  B -- "502" --> D["无响应或网关"]
  B -- "503" --> E["并发超限，看上游"]
  B -- "504" --> F["超时，看时长"]
```

**追问与一句话回答：**
- **500 和 504 在日志里怎么区分？** 500 有堆栈，持续时间不一定长；504 的持续时间接近函数的最大时长。
- **怎么确认是上游而不是我的代码？** 同一路由里热请求也慢、External APIs 的延迟同时上升、与部署时间点不对齐。
- **数据库连接耗尽怎么看？** 并发实例变多时报连接被拒或超时，同时上游错误率上升。
- **限制：** 函数运行时日志每个请求最多 256 行、每行 256 KB、共 1 MB，超出只保留最近的；Pro 无 Observability Plus 时日志只留 1 天。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/errors/FUNCTION_INVOCATION_FAILED；https://vercel.com/docs/errors/FUNCTION_THROTTLED；https://vercel.com/docs/errors/FUNCTION_INVOCATION_TIMEOUT；https://vercel.com/docs/observability/debug-production-errors；https://vercel.com/docs/logs/runtime（2026-12-15 读）

</details>
