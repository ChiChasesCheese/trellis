---
id: runtime-rendering-streaming-operator
node: runtimes
type: qa
---
## Q
Streaming and client rendering: what breaks, and why does the rendering mode matter to the person operating the app?

## A
| Mode | HTML is produced | Served from | What breaks and how it shows |
|---|---|---|---|
| **Streaming** | Shell first, the rest in chunks | Function, chunked response | The status code and headers are already sent: a later error cannot become a 500; a buffering proxy removes the benefit |
| **Client rendering** | In the browser | CDN files plus API calls | Slow first content, API failures show as empty UI, not as server errors |

**Why the operator cares:** the mode decides which requests reach a function at all (cost, cold start, timeout), which are CDN hits, and which cache entries go stale after a deploy. On platforms that cache per deployment, every deploy starts with a cold cache.

**Framework-defined infrastructure:** the platform reads the framework's build output and derives functions, routes and cache rules from it. Debugging therefore needs the framework's conventions: for example, the Next.js build prints a route table marking each route static, SSG or dynamic, and, without Cache Components, reading `cookies` in a layout or page opts the route into dynamic rendering.

## Q zh
流式渲染与客户端渲染：什么会坏？为什么渲染模式对运维重要？

## A zh
| 模式 | HTML 何时产生 | 从哪里提供 | 会坏什么、怎么表现 |
|---|---|---|---|
| **流式渲染（streaming）** | 先发外壳，其余分块发送 | 函数，分块响应 | 状态码和头已经发出：之后的错误变不成 500；中间有缓冲的代理会让收益消失 |
| **客户端渲染** | 在浏览器里 | CDN 文件加 API 调用 | 首屏内容慢；API 失败表现为空白界面，不是服务端错误 |

**运维为什么关心：** 模式决定哪些请求会到达函数（成本、冷启动、超时）、哪些是 CDN 命中、部署后哪些缓存条目会过期。按部署隔离缓存的平台上，每次部署都从冷缓存开始。

**框架定义的基础设施：** 平台读取框架的构建产物，推导出函数、路由和缓存规则。所以排障需要懂框架的约定：例如 Next.js 的构建输出会打印一张路由表，标明每个路由是静态、SSG 还是动态；在没有启用 Cache Components 时，在 layout 或页面里读取 `cookies` 会让该路由变成动态渲染。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Incremental Static Regeneration》与《CDN cache》：再生失败继续提供旧页面并在 30 秒后重试、缓存按部署隔离、`s-maxage`（https://vercel.com/docs/incremental-static-regeneration 、https://vercel.com/docs/caching/cdn-cache，2026-12-15 读）；Next.js 文档 `cookies` API 参考（没有 Cache Components 时，在 layout 或页面里使用 `cookies` 会让路由进入动态渲染；https://nextjs.org/docs/app/api-reference/functions/cookies，2026-12-15 读）；Vercel 博客《Vercel Agent》中的 "framework-defined infrastructure"（https://vercel.com/blog/vercel-agent，2026-12-15 读）。

</details>
