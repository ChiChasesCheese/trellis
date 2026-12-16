---
id: vcl-fn-cdn-cache
node: platform.functions
type: qa
step: 5
---
## Q
Vercel 的 CDN 缓存怎么决定缓存什么？`x-vercel-cache` 的六种状态和 MISS、BYPASS、STALE 的原因各是什么，在日志里怎么读？

## A
**什么会被缓存：**
- 静态文件自动缓存，在该部署的生命周期内有效；内容寻址的静态资源（`/_next/static/immutable/` 和 `/_vercel/immutable/` 下）用 `Cache-Control: public, max-age=31536000, immutable`，即一年，可跨部署保留；想删掉误发布的密钥要用专门的 API。
- Function 的响应只有带下面任一指令才会被缓存：`s-maxage=N`、`s-maxage=N, stale-while-revalidate=Z`、再加 `stale-if-error=Z`。不支持 `proxy-revalidate`。
- 函数里设的 `Cache-Control` 会覆盖 `vercel.json` 或 `next.config.js` 里对同一路由的头。`CDN-Cache-Control` 和 `Vercel-CDN-Cache-Control` 只针对 CDN。Vercel 在把响应交给浏览器之前去掉 `s-maxage` 等指令。
- 缓存按部署隔离：每次新部署的缓存都是冷的。

**六种状态：** `HIT` 来自缓存；`MISS` 没有可用的缓存，走了函数或源站（可缓存则存下来）；`BYPASS` 有意跳过缓存；`STALE` 返回了过期副本并在后台重新生成；`PRERENDER` 来自静态存储（构建时预渲染）；`REVALIDATED` 缓存项已被删除，前台同步重新生成，请求要等完整生成延迟。头 `x-vercel-cache` 给状态，运行时日志在 Cache 部分给状态和原因。

**原因（只在不是普通命中时出现；动态路由每次 MISS 是正常的，没有原因）：**

| 状态 | 原因 | 含义与处理 |
|---|---|---|
| MISS | Cold | 路径还没缓存：新部署后、从未请求过、或冷门项被区域缓存淘汰。ISR 和 PPR（Partial Prerendering，部分预渲染，静态外壳加动态片段） 路径出现它，常说明没在构建时预渲染 |
| MISS | Request collapsed | 多个访客同时请求同一未缓存路径，只有第一个到源站，其余等它；防缓存雪崩 |
| MISS | Error | 读缓存存储失败，退回函数；不是应用错误 |
| MISS | Vary key denied | 源站发了 `Vary: Cookie` 这类每人几乎不同的头，响应不被缓存；原因里写 `vary_key_denied:cookie`。响应真不随该头变化就去掉，真变化就用 `Cache-Control: private` |
| BYPASS | Draft Mode | 请求的 `__prerender_bypass` cookie 匹配，用于预览未发布内容 |
| BYPASS | Prerender Bypass | 命中路由的 `experimentalBypassFor` 配置（头、cookie、查询参数、User-Agent） |
| BYPASS | Crawler | 已知爬虫命中本应返回预渲染兜底壳的路径，改为等完整渲染 |
| STALE | Time-based revalidation | 过了再验证窗口，返回旧的并后台重新生成 |
| STALE | Tag-based invalidation | 缓存标签被标记失效，下次请求返回旧的并后台再生成 |
| STALE | Revalidation error | 后台再生成失败（函数报错、源站不可达），继续返回最近一次成功的 |
| REVALIDATED | Tag-based deletion | 按标签删除了缓存项（`dangerouslyDeleteByTag`、不带 cache-life 的 `revalidateTag`） |

**症状到原因的映射：**
- **内容过期：** 后台再生成一直失败（STALE，Revalidation error），或 `s-maxage` 太长，或没有清除缓存。
- **缓存从不命中：** Vary key denied、响应带了 `Set-Cookie`、没有 `s-maxage`。
- **费用或调用量突增：** 本该缓存的路由变成动态，每个请求都 MISS 并调用函数。
- **部署后第一批请求慢：** Cold，新部署的缓存冷，预渲染热门路径能缓解。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/caching/cdn-cache；https://vercel.com/docs/caching/cache-status；https://vercel.com/docs/incremental-static-regeneration（2026-12-15 读）。

</details>
