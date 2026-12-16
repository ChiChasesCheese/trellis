---
id: vcl-fn-slow-route
node: platform.functions
type: qa
step: 8
---
## Q
在 Vercel 上某条路由部署后变慢，具体查哪些数据、用哪些命令，怎么区分是函数自己慢、上游慢、冷启动还是区域不对？

## A
Vercel 文档里有一个直接的例子：在 Slack 里 `@Vercel` 问"为什么昨天部署后 `/api/checkout` 的 p75（第 75 百分位延迟）涨了"，再追问"加个测试并开 PR"。它支持的场景描述是：用函数时长、外部 API 延迟和 Core Web Vitals 诊断慢路由，然后开一个测试过的 PR。

**一步一步（调试慢函数的官方流程）：**
1. **找慢路由：** Observability > Vercel Functions，按时长排序；`vercel logs --environment production --query 'source:function' --since 1h`。时长百分位和按路径拆分要 Observability Plus。
2. **量时间分解：** `vercel httpstat /api/slow-endpoint` 给出 DNS、TCP、TLS、服务器处理、传输各段耗时。服务器处理段最大，才是函数代码或它的依赖慢。
3. **看配置：** `vercel inspect <部署 URL> --json`，读 `memorySize`、`deployedTo`（区域）、`timeout`。内存太小会被 CPU 节流；区域离数据库远，每次查询多一次跨区域往返；`timeout` 贴近实际耗时则可能被终止。
4. **查上游：** 路由的 External APIs 页看每个主机名的延迟和错误率；日志里搜 `timeout`、`ECONNREFUSED`。
5. **判冷启动：** 第一次请求慢、后两次快就是冷启动（连续三次 `vercel httpstat` 对比）；或在 Advanced metrics 的 Start Type 看冷启动占比。
6. **看缓存：** `x-vercel-cache` 从 HIT 变成总是 MISS（比如多了 `Vary: Cookie`，或页面从静态变动态）会让流量打到函数上，路由整体变慢。
7. **看客户端：** Core Web Vitals（谷歌定义的页面加载、交互、布局稳定三类用户体验指标）变差而服务端时长没变，则问题在前端（包变大、图片）。
8. **对齐变更：** 比较部署前后同一路由的时长分布，定位到第一个出现变慢的部署；`vercel bisect --good <好部署> --bad <坏部署> --path /api/slow-endpoint` 在两者之间二分。

```mermaid
flowchart TB
  A["路由变慢"] --> B["httpstat 量各段"]
  B --> C{"服务器处理最大？"}
  C -- "否" --> D["网络、TLS、传输"]
  C -- "是" --> E{"冷启动占比高？"}
  E -- "是" --> F["预热、减初始化"]
  E -- "否" --> G{"上游慢？"}
  G -- "是" --> H["上游或区域"]
  G -- "否" --> I["函数代码或内存"]
```

**验证修复：** 部署预览，`vercel httpstat /api/slow-endpoint --deployment <预览 URL>` 对比，再上线并观察 `vercel logs ... --since 5m`。

**一个陷阱：** 上游 API 流量突增也会让路由变慢，看起来像代码回归；先看变慢是否跟部署时间点对齐，而不是跟流量曲线对齐。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/functions/debug-slow-functions；https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/observability/observability-plus；https://vercel.com/docs/observability/debug-production-errors（2026-12-15 读）

</details>
