---
id: vcl-dep-framework-defined
node: platform.deployments
type: qa
step: 9
---
## Q
Vercel 的 framework-defined infrastructure 是什么？Next.js 的静态、服务端、增量静态再生成（ISR）、流式各自在 Vercel 上落到什么基础设施，为什么排查 agent 必须懂框架的约定？

## A
**思路：** 传统的基础设施即代码（IaC）由人写配置描述机器。Framework-defined infrastructure（Malte Ubl，2023-03-07）让构建程序读框架代码，理解意图，自动生成所需的基础设施。框架的概念成了实现细节之上的抽象，开发者不写配置。

**机制：** 框架构建时输出文件系统规范 Build Output API（目录 `.vercel/output`）：路由表、静态文件、Function、预渲染配置。路由表被部署到 Vercel 的网关，网关知道每条路由该调用哪种基础设施。框架作者按这个目录规范输出，就能使用 Vercel 的 Functions、路由、缓存等全部能力；没有框架的人也可以自己填这个目录。

**渲染模式落到什么上：**

| 模式 | 触发写法（Next.js） | 在 Vercel 上 | 对运维的含义 |
|---|---|---|---|
| 静态生成 | 构建期生成 HTML | 静态文件，CDN 直接返回，不部署 Function | 无冷启动、无调用费；构建时间随页数增长 |
| 服务端渲染 | 每次请求渲染 | 部署一个 Function，每次请求调用 | 有冷启动、超时和调用成本；`x-vercel-cache` 多为 MISS |
| ISR | 带 `revalidate` 的页面 | 缓存页面，到期或按需在后台重新生成 | 状态为 `PRERENDER`、`HIT`、`STALE`；后台再生成失败时继续返回旧页面 |
| 流式 | 响应分块（HTML 与 RSC 载荷） | Function 边算边发 | 首字节早，但总时长仍计入最大时长 |
| Middleware | 中间件文件 | 自动配置路由中间件 | 日志里单独一类资源 |

同样的代码改动会改变基础设施：把 `getServerSideProps` 改成 `getStaticProps`，这个页面就不再需要 Function；在页面里读 cookie 会把本来可缓存的路由变成每次渲染，现象是调用量和费用上升、缓存命中率下降。

**对排查 agent 的含义：**
1. 要先知道一条路由是静态、ISR 还是动态，才知道该去看 CDN 缓存头、ISR 再生成日志还是 Function 日志。
2. 部署之间路径可能整体换了形态：一个提交把静态页变成动态页，故障或成本变化的原因在框架约定，不在配置文件。
3. 构建输出（路由表、Function 清单）是平台与框架的接口：路由或 Function 数量在两次构建之间的变化，是"这次部署改了什么"的直接证据。
4. 掌握到概念层面即可：哪种模式落到 CDN、哪种落到 Function，不需要 TypeScript 语法。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/framework-defined-infrastructure（2023-03-07）；https://vercel.com/docs/build-output-api；https://vercel.com/docs/incremental-static-regeneration；https://vercel.com/docs/caching/cache-status（2026-12-15 读）。成本例子参照 2026-07-21 的 Vercel Agent 博文：一次代码改动让页面每次请求都渲染而不是缓存。读 cookie 会使页面变动态是 Next.js 的通用行为，不是这些页面明说的。

</details>
