---
id: vcl-fn-slow-route
node: platform.functions
type: qa
step: 8
---
## Q
在 Vercel 上某条路由部署后变慢，具体查哪些数据、用哪些命令，怎么区分是函数自己慢、上游慢、冷启动还是区域不对？

## A
**先用 `vercel httpstat` 看时间花在哪一段：只有"服务器处理"最大才轮到查函数、上游、冷启动、区域，最后对齐到第一个变慢的部署。** Vercel 文档的例子：在 Slack `@Vercel` 问"为什么昨天部署后 `/api/checkout` 的 p75 涨了"，再追问"加个测试并开 PR"。

**流程（官方调试慢函数）：**
1. **找慢路由：** Observability > Vercel Functions 按时长排序；`vercel logs --environment production --query 'source:function' --since 1h`。时长百分位和按路径拆分要 Observability Plus。
2. **分段计时：** `vercel httpstat /api/slow-endpoint` 给 DNS、TCP、TLS、服务器处理、传输各段。服务器处理最大才是函数或其依赖慢。
3. **看配置：** `vercel inspect <部署 URL> --json` 读 `memorySize`、`deployedTo`、`timeout`。内存小被 CPU 节流；区域离数据库远则每次查询多一次跨区域往返；`timeout` 贴近耗时可能被终止。
4. **查上游：** External APIs 页看每主机名延迟和错误率；日志搜 `timeout`、`ECONNREFUSED`。
5. **判冷启动：** 第一次慢后两次快（连续三次 `httpstat`）；或 Advanced metrics 的 Start Type 看占比。
6. **看缓存：** `x-vercel-cache` 从 HIT 变总是 MISS（如多了 `Vary: Cookie`，或页面从静态变动态）会让流量打到函数。
7. **看客户端：** Core Web Vitals（页面加载、交互、布局稳定的用户体验指标）变差而服务端时长没变，问题在前端（包变大、图片）。
8. **对齐变更：** 比较部署前后同路由的时长分布，找第一个变慢的部署；`vercel bisect --good <好部署> --bad <坏部署> --path /api/slow-endpoint` 二分。

```mermaid
flowchart TB
  A["路由变慢"] --> B["httpstat 量各段"]
  B --> C{"服务器<br/>处理最大？"}
  C -- "否" --> D["网络、TLS、<br/>传输"]
  C -- "是" --> E{"冷启动<br/>占比高？"}
  E -- "是" --> F["预热、<br/>减初始化"]
  E -- "否" --> G{"上游慢？"}
  G -- "是" --> H["上游或区域"]
  G -- "否" --> I["函数代码或内存"]
```

**验证修复：** 部署预览，`vercel httpstat /api/slow-endpoint --deployment <预览 URL>` 对比，上线后看 `vercel logs ... --since 5m`。

**陷阱：** 上游流量突增也会让路由变慢，像代码回归；先看变慢是否对齐部署时间点，而不是流量曲线。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/functions/debug-slow-functions；https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/observability/observability-plus；https://vercel.com/docs/observability/debug-production-errors（2026-12-15 读）

</details>
