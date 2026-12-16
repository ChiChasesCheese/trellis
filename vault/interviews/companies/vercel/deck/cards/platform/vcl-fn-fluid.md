---
id: vcl-fn-fluid
node: platform.functions
type: qa
step: 1
---
## Q
Vercel 的 Fluid compute 和传统 serverless 有什么不同？为什么它适合大部分时间在等模型响应的 agent？按什么计费，怎么算？

## A
**Fluid 让一个实例同时处理多个调用，并且等 I/O 时不计 CPU 钱；agent 大部分时间在等模型，所以成本主要是内存，而内存被并发摊薄。**

传统 serverless：一个实例同时只处理一个调用，等 LLM 或数据库时实例闲着也被占着；并发多了就起更多实例，每个都冷启动、整段计费。

**Fluid（Node.js 和 Python 运行时）：**
- **实例内并发：** 多个调用共享一个实例，先用已有空闲资源再扩容。单实例并发数和能否调整文档没公开；唯一明确的共享上限是文件描述符 1,024。
- **计费：** Active CPU（只计真正占 CPU 的毫秒，等 I/O 暂停）加 Provisioned Memory（实例存活期间按 GB 小时，等 I/O 也计）加调用次数。
- **`waitUntil`：** 响应发出后继续跑后台任务；Next.js 15.1 起用 `after()`。仍计入最大时长。
- **冷启动：** 字节码缓存（Node.js 20+，仅生产）；生产部署预热。
- **故障转移：** 先同区域另一可用区，再下一个最近区域；多区域 `functionFailoverRegions` 仅 Enterprise。
- **错误隔离：** 未捕获异常时让在飞请求完成后才停进程，坏请求不拖垮同实例其他请求。
- 2025-04-23 起新项目默认开启；`vercel.json` 的 `"fluid": true` 可按部署开启。

```mermaid
flowchart TB
  A["请求 1 等 LLM"] --> I["同一实例"]
  B["请求 2 等 LLM"] --> I
  C["请求 3 算 CPU"] --> I
  I --> D["Active CPU 只计 C"]
  I --> E["内存按实例存活计一次"]
```

**算账（iad1：CPU $0.128/小时，内存 $0.0106/GB 小时，调用 $0.60/百万次）：** 2 GB 函数，每次等 LLM 30 秒、用 CPU 40 毫秒。
- CPU：0.04 ÷ 3600 × $0.128 ≈ $0.0000014。
- 内存，独占实例：2 × 30/3600 × $0.0106 ≈ $0.000177。
- 10 个请求并发共用一个存活约 30 秒的实例：内存仍约 $0.000177，不是 $0.00177；CPU 合计 $0.000014。

**隔离是进程级，不是 microVM：** 并发请求共享进程和全局状态，模块作用域里的"当前用户"、可变缓存会泄露到别的请求，要用请求局部变量。

**时长：** 默认 300 秒；Hobby 最长 300；Pro 和 Enterprise 最长 800；1800 秒是 beta，需每个函数单独设 `maxDuration`。更长的任务用 Workflow，不受函数上限约束。

**Vercel 自述数字：** AI Gateway 上线首月约 16,000 运行小时，只有约 1,200 小时是 CPU 工作，其余约 14,800 小时在等模型供应商：CPU 时间只占约 7.5%。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/fluid-compute；https://vercel.com/docs/functions/usage-and-pricing；https://vercel.com/docs/functions/limitations；https://vercel.com/docs/workflows（2026-12-15 读）。16,000 与 1,200 小时来自 https://vercel.com/blog/how-ai-gateway-runs-on-fluid-compute（2025-11-06，2026-12-15 读），数字是 Vercel 自述。

</details>
