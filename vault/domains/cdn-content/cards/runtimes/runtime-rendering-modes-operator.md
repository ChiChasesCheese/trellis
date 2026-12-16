---
id: runtime-rendering-modes-operator
node: runtimes
type: qa
---
## Q
Static generation, server rendering and incremental regeneration: what runs where, and what breaks in production?

## A
Pick the mode per route by asking where the HTML is produced, how long it lives, and what happens when producing it fails.

| Mode | HTML is produced | Served from | What breaks and how it shows |
|---|---|---|---|
| **Static generation** | At build time | CDN files; no function runs | Stale until the next deploy; build time grows with page count and can hit the build time limit |
| **Server rendering (SSR)** | On every request, in a function | Function, optionally cached by `Cache-Control: s-maxage` | Function timeouts (504), cold starts, concurrency throttling (503), database connections; cost rises with traffic |
| **Incremental regeneration (ISR)** | At build or first request; regenerated in the background after a TTL or on demand | Cached copy, stale-while-revalidate | If regeneration fails, the stale page keeps being served and errors only show in logs; purge propagation lag |

## Q zh
静态生成、服务端渲染和增量再生：什么跑在哪里，生产里什么会坏？

## A zh
按路由选模式，问三件事：HTML 在哪里产生、能存活多久、产生失败时会怎样。

| 模式 | HTML 何时产生 | 从哪里提供 | 会坏什么、怎么表现 |
|---|---|---|---|
| **静态生成** | 构建时 | CDN 文件，不运行函数 | 到下次部署前都是旧的；构建时间随页面数增长，可能撞到构建时限 |
| **服务端渲染（SSR）** | 每个请求在函数里产生 | 函数；可用 `Cache-Control: s-maxage` 缓存 | 函数超时（504）、冷启动、并发限流（503）、数据库连接；成本随流量上升 |
| **增量再生（ISR）** | 构建时或首次请求；TTL 到期后或按需在后台重新生成 | 缓存副本，stale-while-revalidate | 再生失败时继续提供旧页面，错误只出现在日志里；清除传播有延迟 |

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Incremental Static Regeneration》与《CDN cache》：再生失败继续提供旧页面并在 30 秒后重试、缓存按部署隔离、重新验证后各区域缓存在约 300 毫秒内更新（清除传播有一个有限的延迟）、`s-maxage`（https://vercel.com/docs/incremental-static-regeneration 、https://vercel.com/docs/caching/cdn-cache，2026-12-15 读）；Next.js 文档 `cookies` API 参考（没有 Cache Components 时，在 layout 或页面里使用 `cookies` 会让路由进入动态渲染；https://nextjs.org/docs/app/api-reference/functions/cookies，2026-12-15 读）；Vercel 博客《Vercel Agent》中的 "framework-defined infrastructure"（https://vercel.com/blog/vercel-agent，2026-12-15 读）。

</details>
