---
id: vcl-fn-say-500s
node: platform.functions
type: qa
step: 10
---
## Q
面试里被问"一个 serverless web 应用返回 500，可能的原因有哪些，怎么区分"，用 Vercel 的情形怎么答？

## A
**口述（6 点）：**
1. **先分状态码：** 500 多是你的代码（`FUNCTION_INVOCATION_FAILED`，崩溃或未处理异常）；502 无响应（`NO_RESPONSE_FROM_FUNCTION`）或网关到上游；503 并发超限（`FUNCTION_THROTTLED`）；504 超时（`FUNCTION_INVOCATION_TIMEOUT`）。
2. **按路由和部署聚合：** `vercel logs requests --environment production --query 'httpStatus:500' --json --since 1h` 看集中在哪条路由；再 `vercel logs ... --query 'level:error'` 读错误消息（请求记录不含日志消息）。
3. **对齐部署：** 错误从哪个部署的 `PROMOTED` 时间开始；`vercel list`、`vercel inspect`；不确定用 `vercel bisect` 二分。
4. **持续时间分布：** 贴近上限（300 或 800 秒）是超时；整体右移是上游变慢；仅首个请求慢是冷启动。
5. **上游和资源：** External APIs 错误率与延迟；数据库连接是否被大量并发实例耗尽；缺失的环境变量；OOM 时运行时停掉函数返回 5xx，看 Advanced metrics 的 Memory Usage 和 P99 Peak Memory（持续 80% 到 90% 有风险），孤立的 OOM 崩溃可能不触发告警。
6. **先止血再修：** 严重时回滚到上一个部署再验证；回滚没效果说明不是这次代码。

```mermaid
flowchart TB
  A["500 或 5xx"] --> B{"状态码"}
  B -- "500" --> C["应用异常，看堆栈"]
  B -- "502" --> D["无响应或网关"]
  B -- "503" --> E["并发超限，看上游"]
  B -- "504" --> F["超时，看时长"]
```

**追问：**
- **500 和 504 日志怎么分？** 500 有堆栈、时长不一定长；504 时长接近函数最大时长。
- **怎么确认是上游？** 同路由热请求也慢、External APIs 延迟同时上升、与部署时间点不对齐。
- **连接耗尽怎么看？** 并发实例变多时报连接被拒或超时，同时上游错误率上升。
- **日志限制：** 每个请求最多 256 行、每行 256 KB、共 1 MB，超出只留最近的；Pro 无 Observability Plus 日志只留 1 天。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/errors/FUNCTION_INVOCATION_FAILED；https://vercel.com/docs/errors/FUNCTION_THROTTLED；https://vercel.com/docs/errors/FUNCTION_INVOCATION_TIMEOUT；https://vercel.com/docs/observability/debug-production-errors；https://vercel.com/docs/logs/runtime（2026-12-15 读）

</details>
