---
id: vcl-fn-isr-failure
node: platform.functions
type: qa
step: 6
---
## Q
Vercel 上 ISR（增量静态再生成）怎么工作？后台再生成失败时用户看到什么，所以"内容过期"的故障在日志里是什么样？

## A
**ISR 是 stale-while-revalidate：访客不能等，所以先给缓存页，后台再生成；后台失败时用户看到旧内容而不是错误，故障只在再生成的函数日志里。**

```mermaid
flowchart TB
  A["请求"] --> B{"CDN 有缓存"}
  B -- "有" --> C["直接返回"]
  B -- "无" --> D["ISR 缓存"]
  D -- "无" --> E["调用函数生成"]
  C -.-> F["到期或按需触发"]
  F --> G{"后台再生成成功？"}
  G -- "是" --> H["更新并清除各区域"]
  G -- "否" --> I["保留旧页 30 秒后重试"]
```

**要点：**
- **缓存位置：** ISR 缓存是持久存储，位于函数区域旁，按部署隔离，内容持续到你再验证它，或 31 天没人访问被淘汰。CDN 未命中时先读它，再决定是否调用函数（cache shielding）。
- **请求折叠：** 同一未缓存路径被并发请求时，每个区域折叠成一次函数调用，保护后端。
- **全局清除：** 重新验证成功后，所有区域在 300 毫秒内一致更新；HTML 和数据载荷一起清除，所以整页加载和客户端跳转看到同一版本。
- **触发：** 间隔到期自动再验证，或 API 按需再验证，都在后台执行；构建时只预渲染热门页，其余按需生成，缩短构建时间。
- **回滚：** 旧部署生成过的缓存不清，回滚不丢已生成的内容；但每个新部署用自己的缓存，不继承旧的。

**失败怎么处理：** 以下情况算再生成失败：网络错误（超时、连接失败）；返回的状态码不是 200、301、302、307、308、404、410 之一；函数执行失败或运行时错误。失败时 Vercel 保留旧内容，把 TTL 设为 30 秒，之后重试。

**这对排查意味着：** 数据源坏了（CMS 挂了、数据库超时、上游返回 500），用户看到的不是错误而是旧内容，错误只在后台的再生成调用里出现。所以：
- 症状是"内容没更新"而不是 5xx；`x-vercel-cache: STALE`，原因是 Revalidation error。
- 证据在 ISR 路由的函数日志里（requestType 为 `isr`）：再生成的调用失败，错误堆栈在那里；Observability 的 ISR 视图有再验证数据（详细时长和再验证数据要 Observability Plus）。
- 不要只看 5xx 告警：一个全是 STALE 的路由不会触发错误异常告警。

**额外限制：** ISR 页面过大会触发构建错误 "Oversized Incremental Static Regeneration page"（在 Vercel 的错误清单里）；每次再生成是一次函数调用并计费。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/incremental-static-regeneration；https://vercel.com/docs/caching/cache-status；https://vercel.com/docs/logs/runtime；https://vercel.com/docs/observability/observability-plus；https://vercel.com/docs/errors/error-list（2026-12-15 读）

</details>
