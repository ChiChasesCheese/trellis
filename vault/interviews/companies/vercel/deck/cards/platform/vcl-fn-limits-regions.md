---
id: vcl-fn-limits-regions
node: platform.functions
type: qa
step: 3
---
## Q
Vercel Function 有哪些具体的限额？默认区域在哪、函数离数据库远了会怎样？冷启动在哪里看得到？

## A
**最常见的慢是函数区域离数据库远（每次查询多一次跨区域往返）；最常撞的限额是 300 秒时长、4.5 MB 响应和共享的 1,024 个文件描述符。**

| 项（Fluid compute） | Hobby | Pro / Enterprise |
|---|---|---|
| 最长时长 | 300 秒（默认也是） | 默认 300，上限 800；1800 是 beta，逐函数设 `maxDuration` |
| 内存与 CPU | 2 GB / 1 vCPU | 默认同左，最大 4 GB / 2 vCPU |
| 请求体 | 4.5 MB（Node.js、Python、Bun 的 20 MiB 是公开 beta） | 同左 |
| 响应体 | 4.5 MB，流式除外；超出 500 `FUNCTION_RESPONSE_PAYLOAD_TOO_LARGE` | 同左 |
| 部署包（解压后） | 250 MB；Python 500 MB；大函数 beta 到 5 GB | 同左 |
| 文件描述符 | 1,024，并发执行共享，含运行时自用 | 同左 |
| 区域数 | 单区域 | Pro 最多 5 个，Enterprise 不限 |

- 时长含处理请求和发送响应，流式也算，到了返回 504。
- **文件描述符共享：** 每个 socket、打开的文件占一个，并发多且连接不复用会耗尽，表现为莫名连接失败。
- 超 4.5 MB 的上传让浏览器直传 Vercel Blob，函数只负责授权。
- 优先级：函数代码里的 `maxDuration` > `vercel.json` > 控制台 > Fluid 默认。

**区域：** 新项目函数默认华盛顿 `iad1`（多数数据源在美东）。`vercel.json` 的 `regions` 可改，也可单函数覆盖；Enterprise 用 `functionFailoverRegions`（每函数最多 4 个）。价格按区域不同（iad1 CPU $0.128/小时，gru1 $0.221/小时）。**慢查询排查：** 一页 10 次串行查询就是 10 次跨区域往返。`vercel inspect <部署 URL> --json` 里 `deployedTo` 是函数区域，`memorySize`、`timeout` 是内存和最大时长，先比对数据库区域。

**冷启动：** 从零分配资源、加载代码、初始化运行时、建连接，可达数秒；长时间无人访问被归档后，下次取消归档再多至少 1 秒。Vercel 自述（Scale to one，2025-09-18）：99.37% 请求零冷启动，靠 Pro 和 Enterprise 生产部署始终保留至少一个实例（说挡掉约三分之一潜在冷启动）、实例复用、预测扩容、字节码缓存、Rolling Releases；没给测量方法，当厂商数字。**怎么看：** Observability > Functions > 路由 > Advanced metrics 的 Start Type（冷或热）、CPU 节流、TTFB。只有首个请求慢是冷启动；热请求也慢去看 External APIs 上游延迟。内存太小会被 CPU 节流，加内存也加 CPU。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/functions/limitations；https://vercel.com/docs/fluid-compute；https://vercel.com/docs/functions/configuring-functions/region；https://vercel.com/docs/functions/usage-and-pricing；https://vercel.com/docs/functions/debug-slow-functions；https://vercel.com/blog/scale-to-one-how-fluid-solves-cold-starts（2026-12-15 读）

</details>
