---
id: vcl-fn-limits-regions
node: platform.functions
type: qa
step: 3
---
## Q
Vercel Function 有哪些具体的限额？默认区域在哪、函数离数据库远了会怎样？冷启动在哪里看得到？

## A
**限额（Fluid compute 下）：**

| 项 | Hobby | Pro / Enterprise |
|---|---|---|
| 最长时长 | 300 秒（默认也是 300） | 默认 300 秒，上限 800 秒；1800 秒是 beta，需逐函数设 `maxDuration` |
| 内存与 CPU | 2 GB / 1 vCPU | 默认 2 GB / 1 vCPU，最大 4 GB / 2 vCPU |
| 请求体 | 4.5 MB（Node.js、Python、Bun 的 20 MiB 是公开 beta） | 同左 |
| 响应体 | 4.5 MB，流式响应除外；超出返回 500 `FUNCTION_RESPONSE_PAYLOAD_TOO_LARGE` | 同左 |
| 部署包（解压后） | 250 MB；Python 500 MB；大函数 beta 到 5 GB | 同左 |
| 文件描述符 | 1,024，所有并发执行共享，含运行时自己用的 | 同左 |
| 区域数 | 单区域 | Pro 最多 5 个，Enterprise 不限 |

- 时长包括处理请求和发送响应，流式响应也算；到了就返回 504。
- **文件描述符共享**是并发实例的隐患：每个 socket、打开的文件都占一个，并发调用多、连接不复用时会耗尽，表现为莫名的连接失败。
- 上传超 4.5 MB 的文件，让浏览器直传 Vercel Blob，函数只负责授权。
- 设置优先级：函数代码里的 `maxDuration` > `vercel.json` > 控制台 > Fluid 默认。

**区域：** 新项目的函数默认在华盛顿 `iad1`，因为多数数据源在美国东岸。可在 `vercel.json` 用 `regions` 改，也能对单个函数覆盖；Enterprise 用 `functionFailoverRegions`（每个函数最多 4 个）。函数运行价格按区域不同（iad1 CPU $0.128/小时，圣保罗 gru1 $0.221/小时）。

**区域与数据库不在一处是最常见的慢：** 每次查询都多一次跨区域往返，一个页面发 10 次串行查询就是 10 次。`vercel inspect <部署 URL> --json` 里的 `deployedTo` 是函数区域，`memorySize` 和 `timeout` 是内存和最大时长。先比对区域和数据库区域。

**冷启动：** 实例从零初始化，要分配资源、加载代码、初始化运行时、建立连接，可达数秒。函数长时间无人访问被 Vercel 归档后，下一次请求取消归档，冷启动至少再多 1 秒。Vercel 自述（Scale to one，2025-09-18）：99.37% 的请求零冷启动，方式是 Pro 和 Enterprise 的生产部署始终保留至少一个实例（scale to one，说是挡掉约三分之一的潜在冷启动）、实例复用、预测扩容、字节码缓存、Rolling Releases；没给出测量方法，把它当厂商数字。排查时在 Observability > Functions > 选路由 > Advanced metrics 看 Start Type（冷或热）、CPU 节流和 TTFB（首字节时间）。只有第一个请求慢，后面快，就是冷启动；热请求也慢，去看 External APIs 的上游延迟。内存太小会被 CPU 节流，加内存也加 CPU。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/functions/limitations；https://vercel.com/docs/fluid-compute；https://vercel.com/docs/functions/configuring-functions/region；https://vercel.com/docs/functions/usage-and-pricing；https://vercel.com/docs/functions/debug-slow-functions；https://vercel.com/blog/scale-to-one-how-fluid-solves-cold-starts（2026-12-15 读）

</details>
