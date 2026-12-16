---
id: runtime-serverless-500-causes
node: runtimes
type: qa
---
## Q
A serverless web app starts returning 5xx. What do the status codes mean, and what do the four causes inside your own function look like?

## A
The status code is the first filter. The function sits behind the platform's gateway, so a gateway status often means your function crashed or ran out of time, not that the platform broke.

| Status | Usual meaning on a serverless platform |
|---|---|
| 500 | Your code threw, or the runtime crashed during the invocation |
| 502 | The gateway got no valid response: crash at startup, uncaught global exception, syntax error in a new deployment |
| 503 | Capacity: concurrency limit hit, requests throttled |
| 504 | The function exceeded its maximum duration, or an upstream did not answer in time |

| Cause | Signature | Separating evidence |
|---|---|---|
| Application exception | Stack trace in the invocation log; duration short | Errors confined to one route or deployment; the same input fails every time |
| Timeout | Log line such as "Task timed out after N seconds"; status 504 | Duration of failed requests piles up at the configured maximum |
| Out of memory | Process killed (exit code 137, "signal: killed"); log ends with no stack trace | Peak memory counter close to the configured size; grows with payload size |
| Cold start plus slow init | Slow or failed first request on a new instance; an init duration in the log | Failures concentrated on start type = cold; warm requests fine |

## Q zh
serverless web app 开始返回 5xx。状态码各意味着什么？函数自身的四类原因在日志和指标里是什么样？

## A zh
**状态码是第一道过滤**：serverless 里函数在平台网关后面，所以网关状态码不等于"平台坏了"，往往是你的函数崩了或超时了。

| 状态码 | serverless 平台上的常见含义 |
|---|---|
| 500 | 你的代码抛了异常，或运行时在调用中崩溃 |
| 502 | 网关没拿到有效响应：启动时崩溃、全局未捕获异常、新部署里有语法错误 |
| 503 | 容量：触达并发上限，请求被限流 |
| 504 | 函数超过最大执行时长，或上游没有及时应答 |

| 原因 | 指纹 | 区分的证据 |
|---|---|---|
| 应用异常 | 调用日志里有堆栈；耗时很短 | 错误集中在某个路由或部署；同一输入每次都失败 |
| 超时 | 日志如"Task timed out after N seconds"；状态 504 | 失败请求的耗时堆在配置的最大值上 |
| 内存不足 | 进程被杀（退出码 137、"signal: killed"）；日志戛然而止，没有堆栈 | 内存峰值接近配置大小；随负载大小增长 |
| 冷启动加初始化慢 | 新实例上的第一个请求慢或失败；日志里有初始化耗时 | 失败集中在"冷启动"类型上，热请求正常 |

<details class="pt" markdown="1"><summary>出处</summary>

RFC 9110 §15.6（500、502、503、504 的语义；rfc-editor.org/rfc/rfc9110，2026-12-15 读）；Node.js 文档 System Errors（nodejs.org/api/errors.html）；PostgreSQL 文档 max_connections（postgresql.org/docs/current/runtime-config-connection.html）；Vercel 文档的四个错误码页：https://vercel.com/docs/errors/FUNCTION_INVOCATION_TIMEOUT 、…/FUNCTION_INVOCATION_FAILED 、…/NO_RESPONSE_FROM_FUNCTION 、…/FUNCTION_THROTTLED（2026-12-15 读）。

</details>
