---
id: vcl-fn-cdn-cache
node: platform.functions
type: qa
step: 5
---
## Q
Vercel 的 CDN 缓存怎么决定缓存什么？`x-vercel-cache` 的六种状态和 MISS、BYPASS、STALE 的原因各是什么，在日志里怎么读？

## A
**静态文件自动缓存，Function 响应只有显式带 `s-maxage` 才缓存；`x-vercel-cache` 给状态，运行时日志的 Cache 部分给状态和原因。**

**什么被缓存：**
- 静态文件在该部署生命周期内有效；内容寻址资源（`/_next/static/immutable/`、`/_vercel/immutable/`）用 `public, max-age=31536000, immutable`（一年，跨部署保留；误发布的密钥要用专门 API 删）。
- Function 响应需带 `s-maxage=N`、`s-maxage=N, stale-while-revalidate=Z`，可再加 `stale-if-error=Z`；不支持 `proxy-revalidate`。
- 函数里的 `Cache-Control` 覆盖 `vercel.json` 或 `next.config.js` 对同一路由的头；`CDN-Cache-Control` 和 `Vercel-CDN-Cache-Control` 只针对 CDN；交给浏览器前 Vercel 去掉 `s-maxage` 等指令。
- 缓存按部署隔离，新部署缓存是冷的。

**六种状态：** `HIT` 来自缓存；`MISS` 无可用缓存，走函数或源站（可缓存则存下）；`BYPASS` 有意跳过；`STALE` 返回过期副本并后台再生成；`PRERENDER` 来自构建时预渲染的静态存储；`REVALIDATED` 缓存项已删，前台同步再生成，请求要等完整生成延迟。

**原因（仅非普通命中时出现；动态路由每次 MISS 正常，无原因）：**

| 状态 | 原因 | 含义与处理 |
|---|---|---|
| MISS | Cold | 路径未缓存：新部署后、从未请求、或冷门项被区域缓存淘汰。ISR 和 PPR（部分预渲染，静态外壳加动态片段）路径出现，常说明没在构建时预渲染 |
| MISS | Request collapsed | 多访客同时请求同一未缓存路径，只有第一个到源站，其余等它；防缓存雪崩 |
| MISS | Error | 读缓存存储失败，退回函数；不是应用错误 |
| MISS | Vary key denied | 源站发 `Vary: Cookie` 这类几乎每人不同的头，响应不缓存（原因写 `vary_key_denied:cookie`）。真不随它变就去掉，真变就用 `Cache-Control: private` |
| BYPASS | Draft Mode | `__prerender_bypass` cookie 匹配，预览未发布内容 |
| BYPASS | Prerender Bypass | 命中路由的 `experimentalBypassFor`（头、cookie、查询参数、User-Agent） |
| BYPASS | Crawler | 已知爬虫命中本应返回预渲染兜底壳的路径，改为等完整渲染 |
| STALE | Time-based revalidation | 过了再验证窗口，返回旧的并后台再生成 |
| STALE | Tag-based invalidation | 标签被标记失效，下次请求返回旧的并后台再生成 |
| STALE | Revalidation error | 后台再生成失败（函数报错、源站不可达），继续返回最近成功的 |
| REVALIDATED | Tag-based deletion | 按标签删除了缓存项（`dangerouslyDeleteByTag`、不带 cache-life 的 `revalidateTag`） |

**症状到原因：**
- **内容过期：** 后台再生成一直失败（STALE，Revalidation error），或 `s-maxage` 太长，或没清缓存。
- **从不命中：** Vary key denied、响应带 `Set-Cookie`、没有 `s-maxage`。
- **费用或调用量突增：** 本该缓存的路由变动态，每个请求 MISS 并调用函数。
- **部署后头一批请求慢：** Cold；预渲染热门路径缓解。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/caching/cdn-cache；https://vercel.com/docs/caching/cache-status；https://vercel.com/docs/incremental-static-regeneration（2026-12-15 读）。

</details>
