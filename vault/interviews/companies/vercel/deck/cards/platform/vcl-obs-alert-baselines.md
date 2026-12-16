---
id: vcl-obs-alert-baselines
node: platform.observability
type: qa
step: 4
---
## Q
Vercel 的错误异常告警具体怎么拿当前窗口和基线比？低影响异常为什么要等第二个区间？它怎么控制噪音，Firewall 异常告警又是什么？

## A
**每个已完成的 5 分钟区间和该路由 24 小时基线比：高影响异常立刻触发，低影响等第二个区间确认；偏精确率（少误报）。**

**错误异常（Error Anomaly）：** 按路由和 HTTP 状态组分组，默认 5xx，监视器可改 4xx；还要过平台定义的最低活跃度检查，阈值不在监视器里配。

| 24 小时基线 | 当前 5 分钟区间 | 结果 |
|---|---|---|
| 每区间约 1,000 请求，错误率约 1%（约 10 个），方差小 | 1,000 请求、100 个错误（10 倍） | 高影响异常，该区间结束后立刻触发 |
| 同上 | 1,000 请求、40 个错误（4 倍） | 低影响异常，等下一个区间，两个区间的验证通过才触发 |
| 流量和错误率相近，但最近有过错误尖峰 | 1,000 请求、100 个错误 | 可能不触发：基线方差大，抬高了门槛 |

文档：结果取决于基线流量、错误率、方差和统计置信检查，错误数本身不保证告警；下一个区间不必再出现尖峰，告警反映两个区间的数据。

**用量异常（Usage Anomaly）：** 15 分钟用量同时高于 24 小时均值和 7 天均值超过 4 个标准差，并过最低活跃度；指标是函数调用、时长、CPU 时长（含 Routing Middleware）、Fast Data Transfer、CDN 请求。

**降噪（动机是我对设计的解读，文档只写了机制）：**
- **基线加方差，不用固定阈值：** 夜间 10 个错误和白天 10 个错误意义不同；方差大的路由门槛高。
- **最低活跃度：** 低流量路由 2 个请求 1 个失败不是 50% 的事故。
- **两个区间确认：** 延迟一个区间，换低影响尖峰的精确率。
- **同时高于两个均值（用量）：** 避免周一早上这类每周高峰误报；7 天均值不足 7 天时只用已有数据。
- **激活期：** 启用或重新启用 Observability Plus 后，错误异常等 24 小时、用量异常等 3 天才开始。
- **严重度：** 只有 Medium 和 High 自动启动 AI 调查，也控制调查成本。

**告警时间线：** 比较 Anomaly Started（或 Threshold Breached）和 Detected by Vercel，看问题开始与被发现的延迟；调查完成时间在同一条线上。

**Firewall 异常告警（仅 Priority 项目）：** System Rule Anomaly、Custom Rule Anomaly（命中规则的流量突增）、Bot Traffic Anomaly、BotID Anomaly（BotID 检查突增）。

**自定义监视器：** 用 Observability 指标或比率查询，阈值或异常触发；Speed Insights 和 Web Analytics 的不需要 Plus。

**权衡：** 低影响的慢性问题晚一个区间才发现或永不触发，要自定义监视器补。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/alerts；https://vercel.com/docs/agent/investigation（2026-12-15 读）

</details>
