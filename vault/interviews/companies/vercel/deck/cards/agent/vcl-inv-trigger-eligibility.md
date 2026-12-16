---
id: vcl-inv-trigger-eligibility
node: agent.investigations
type: qa
step: 1
---
## Q
Vercel Agent 的自动调查什么时候触发？什么样的告警才会被调查，前置条件是什么？

## A
**触发源：** Observability 的 anomaly alert（异常告警）。两种内置类型：
- **Error Anomaly（错误异常）：** 某个路由的**5 分钟**错误数相对它近期基线异常高，并通过 Vercel 的最低活跃度检查（过滤低流量噪音）。默认看 5xx，监视器可以改成 4xx；按路由和状态码分组。
- **Usage Anomaly（用量异常）：** **15 分钟**用量同时高于 24 小时均值和 7 天均值**超过 4 个标准差**，并过最低活跃度。指标包括函数调用数、函数时长、CPU 时长、Fast Data Transfer、CDN 请求等。
- 启用 Observability Plus 后：错误异常要等 24 小时才开始，用量异常要等 3 天，7 天均值在不足 7 天时只用已有数据。
- 通知方式：邮件、Slack、webhook。首发文章说启用 Observability Plus 的团队不用配置就有异常告警。

**调查资格：**
- **只对 Medium 和 High 告警自动调查，Low 不触发。** 监视器的严重度设置只控制通知，不影响调查资格。
- 前提：团队订阅了 **Observability Plus**，并开启了 **Vercel Agent 计费**。
- 自动调查要单独开：团队设置 → Agent → Investigations → "Investigate anomalies automatically"，再选"全部项目"或"指定项目"。**Code Review 和 Investigations 分别启用。**
- 不自动也能手动：在告警详情页点 **Investigate**；点 **Investigate Again** 用最新数据重跑。
- 分析过程在告警页**实时流式**显示。关掉自动调查后，手动调查和重新调查仍可用，也会产生费用。

```mermaid
flowchart TD
  A["指标异常"] --> B["告警：错误或用量"]
  B --> C{"严重度"}
  C -- "Low" --> D["只通知"]
  C -- "Medium 或 High" --> E{"已开自动调查？"}
  E -- "否" --> F["通知，可手动查"]
  E -- "是" --> G["查询日志与指标"]
  G --> H["流式给出结论与下一步"]
```

**设计取舍可以这样讲：** 只调查中高严重度是在"噪音、成本、覆盖面"之间做的取舍：每次调查都按读取的数据量付费，对每个低严重度告警都跑会既贵又淹没真正的问题；代价是低严重度的慢性问题要靠人或手动触发发现。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/investigation；https://vercel.com/docs/alerts；https://vercel.com/blog/vercel-agent-can-now-run-ai-investigations（2026-12-15 读）

</details>
