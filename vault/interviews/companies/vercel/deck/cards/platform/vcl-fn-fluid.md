---
id: vcl-fn-fluid
node: platform.functions
type: qa
step: 1
---
## Q
Vercel 的 Fluid compute 和传统 serverless 有什么不同？为什么它适合大部分时间在等模型响应的 agent？按什么计费，怎么算？

## A
**传统 serverless：** 一个实例同一时刻只处理一个调用，调用在等 LLM 或数据库时，这个实例就闲着也被占着；并发多了就起更多实例，每个都要冷启动，每个都按整段时间计费。

**Fluid compute 的做法（Node.js 和 Python 运行时）：**
- **实例内并发：** 多个调用共享同一个函数实例，Vercel 先用已有的空闲资源，再扩容。等 I/O 的调用不独占实例。一个实例同时接多少个请求、能否调整，文档没有公开；文档里唯一明确的共享上限是文件描述符 1,024，由并发执行共同占用。
- **按用量计费：** Active CPU（只计代码真正占 CPU 的毫秒，等 I/O 时暂停）加 Provisioned Memory（实例存活期间按 GB 小时计，等 I/O 也计）再加调用次数。
- **`waitUntil`：** 响应发出后继续跑后台任务（日志、分析）；Next.js 15.1 起用 `after()`。后台工作仍计入最大时长。
- **自动冷启动优化：** 字节码缓存（Node.js 20+，只在生产环境）；生产部署预热。
- **故障转移：** 先转到同区域的另一个可用区，整个区域都不可用时转到下一个最近的区域；多区域故障转移（`functionFailoverRegions`）只有 Enterprise。
- **错误隔离：** 未捕获异常或未处理的 rejection 发生时，Fluid 记录错误并让在飞的请求完成后才停进程，一个坏请求不拖垮同实例的其他请求。
- 2025-04-23 起新项目默认开启；`vercel.json` 里 `"fluid": true` 也可按部署开启。

```mermaid
flowchart TB
  A["请求 1 等 LLM"] --> I["同一实例"]
  B["请求 2 等 LLM"] --> I
  C["请求 3 算 CPU"] --> I
  I --> D["Active CPU 只计 C"]
  I --> E["内存按实例存活计一次"]
```

**算一笔账（iad1：CPU $0.128/小时，内存 $0.0106/GB 小时；调用 $0.60/百万次）：** 一个 2 GB 函数，每次请求等 LLM 30 秒、真正用 CPU 40 毫秒。
- CPU：0.04 秒 ÷ 3600 × $0.128 ≈ $0.0000014。
- 内存，请求独占实例：2 GB × 30/3600 小时 × $0.0106 ≈ $0.000177。
- 同一实例上 10 个这样的请求并发，实例存活约 30 秒：内存仍约 $0.000177，不是 10 倍（$0.00177）；CPU 合计 $0.000014。
- 结论：等待密集型负载的成本主要是内存，实例内并发把它摊薄了十倍。CPU 几乎可以忽略。

**隔离是进程级，不是 microVM：** 传统 serverless 每个函数实例用 microVM 隔离，启动慢、空闲时资源浪费；Fluid 让多个调用共享同一个物理实例（同一个进程和全局状态）。所以全局变量会在并发请求间共享：写在模块作用域里的"当前用户"、可变缓存，会泄露到别的请求。要用请求局部的变量。

**时长：** 默认 300 秒；Hobby 最长 300 秒；Pro 和 Enterprise 最长 800 秒；1800 秒（30 分钟）是 beta，要在每个函数上单独设 `maxDuration`，不是项目默认。更长的任务用 Workflow：函数请求受上限约束，工作流本身不受限。

**AI Gateway 的实际数字：** 上线第一个月约 16,000 个运行小时里只有约 1,200 小时是 CPU 工作，其余约 14,800 小时在等模型供应商，所以只按 CPU 价计费的时间不到 8%。这是 Vercel 自己的说法。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/fluid-compute；https://vercel.com/docs/functions/usage-and-pricing；https://vercel.com/docs/functions/limitations；https://vercel.com/docs/workflows（2026-12-15 读）。16,000 与 1,200 小时来自 https://vercel.com/blog/how-ai-gateway-runs-on-fluid-compute（2025-11-06，2026-12-15 读），数字是 Vercel 自述。

</details>
