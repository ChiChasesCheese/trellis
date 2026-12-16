---
id: vcl-fn-background-choice
node: platform.functions
type: qa
step: 7
---
## Q
在 Vercel 上，普通 Function、Cron、Queue、Workflow、Daemon 怎么选？什么时候一个请求里的函数不够用？

## A
**函数有时长上限，超了就 504；一次 agent 调查很容易超，所以长任务拆成步骤交给 Workflow。**

**上限：** 请求绑定的函数默认 300 秒，Pro 和 Enterprise 最多 800 秒，1800 秒是 beta；`waitUntil` 或流式响应的后台部分也计入。超了以 504 `FUNCTION_INVOCATION_TIMEOUT` 终止。

| 工作负载 | 用什么 | 为什么 |
|---|---|---|
| 一次请求内做完，可重复 | 普通 Function | 最简单；失败重试请求 |
| 定时触发 | Cron（旧功能，正迁往 Schedules） | 向生产部署 URL 发 `GET`，User-Agent `vercel-cron/1.0`，头 `x-vercel-cron-schedule` 带表达式；只"启动"工作，要重试或持久再入队或启动工作流 |
| 彼此独立、每个都要可靠投递和重试 | Queues | 请求返回后异步处理，如处理上传文档 |
| 多步骤，结果要扛崩溃，或等分钟到数月、等外部事件 | Workflows | `'use workflow'` 加 `'use step'`，事件日志记每步，可暂停恢复，不受函数时长限制 |
| 持续运行的消费者（Celery、BullMQ、ffmpeg） | Daemons（公开 beta） | 部署代码或容器，指定实例数，Vercel 保持运行并替换故障实例 |

**Workflow 怎么装进有限的函数：** Vercel Functions 执行工作流和步骤代码，Vercel Queues 可靠调度，托管存储保存状态和事件日志。每步是一次受时长限制的调用，整个工作流不受限，所以"分步，每步在上限内"。

**选择顺序：** 一次请求内可重复做完用函数；定时用 Cron，只触发，真正工作交队列或工作流；单个独立任务只要重试和投递保证用队列；步骤有依赖、要留中间结果、等人或事件、能睡几天用工作流；要常驻自己轮询的进程用 Daemon。

**对 agent：** 排查循环每步是"调模型加调工具"，天然是工作流：崩溃后从最后完成的步骤继续，失败自动重试，等审批时不占计算。纯函数只适合几十秒内的一次性问答。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/background-workers；https://vercel.com/docs/workflows；https://vercel.com/docs/cron-jobs；https://vercel.com/docs/functions/limitations；https://vercel.com/docs/errors/FUNCTION_INVOCATION_TIMEOUT（2026-12-15 读）

</details>
