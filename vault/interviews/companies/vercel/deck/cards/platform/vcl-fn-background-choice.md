---
id: vcl-fn-background-choice
node: platform.functions
type: qa
step: 7
---
## Q
在 Vercel 上，普通 Function、Cron、Queue、Workflow、Daemon 怎么选？什么时候一个请求里的函数不够用？

## A
**先看 Function 的上限：** 请求绑定的函数默认 300 秒，Pro 和 Enterprise 最多 800 秒，1800 秒是 beta；`waitUntil` 或流式响应的后台部分也计入这个时长。超过它，函数就以 504 `FUNCTION_INVOCATION_TIMEOUT` 终止。一次 agent 调查很容易超过这个时间，这就是需要别的东西的原因。

| 工作负载 | 用什么 | 为什么 |
|---|---|---|
| 一次请求内做完，可重复执行 | 普通 Function | 最简单；失败直接重试请求 |
| 要定时触发 | Cron（旧功能，正迁往 Schedules） | Vercel 向生产部署 URL 发 `GET`，User-Agent 是 `vercel-cron/1.0`，头 `x-vercel-cron-schedule` 带表达式；它只"启动"工作，需要重试或持久时再入队或启动工作流 |
| 彼此独立、每个都要可靠投递和重试的任务 | Queues | 请求返回后异步处理，例如处理上传的文档 |
| 多步骤、结果要在崩溃后保留，或要等分钟到数月，或等外部事件 | Workflows | `'use workflow'` 加 `'use step'`，事件日志记录每一步，可暂停、恢复，不受函数时长限制 |
| 持续运行的消费者，比如 Celery、BullMQ、ffmpeg 处理进程 | Daemons（公开 beta） | 部署代码或容器，指定实例数，Vercel 保持运行并替换故障实例 |

**Workflow 怎么把长任务装进有限的函数：** Workflows 由 Vercel Functions 执行工作流和步骤代码，Vercel Queues 可靠地调度这些函数，托管存储保存所有状态和事件日志。每个步骤是一次受函数时长限制的调用，整个工作流本身不受限，所以"分步，每步都在上限之内"。

**选择顺序：**
1. 能在一次请求里结束且可重复？用函数。
2. 需要定时？Cron 只负责触发，把真正的工作交给队列或工作流。
3. 单个任务独立，只需要重试和投递保证？队列。
4. 步骤之间有依赖，要保留中间结果、等人或事件、能睡几天？工作流。
5. 需要一个一直在跑、自己轮询的进程？Daemon。

**对 agent 的含义：** 一个排查 agent 的循环每一步都是"调用模型加调用工具"，天然是工作流：崩溃后从最后一个完成的步骤继续，步骤失败自动重试，等待审批时不占计算。纯函数只适合一次性、几十秒内能完成的问答。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/background-workers；https://vercel.com/docs/workflows；https://vercel.com/docs/cron-jobs；https://vercel.com/docs/functions/limitations；https://vercel.com/docs/errors/FUNCTION_INVOCATION_TIMEOUT（2026-12-15 读）

</details>
