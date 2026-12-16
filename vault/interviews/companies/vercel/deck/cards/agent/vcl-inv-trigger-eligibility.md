---
id: vcl-inv-trigger-eligibility
node: agent.investigations
type: qa
step: 1
---
## Q
Vercel Agent 的自动调查什么时候触发？什么样的告警才会被调查，前置条件是什么？

## A
**异常告警触发调查，但只有 Medium 和 High 才自动查（调查按读取量收费，低严重度全跑又贵又淹没真问题）；还要 Observability Plus、Agent 计费和单独打开的自动开关。**

**触发源：** anomaly alert，两种内置类型：
- **Error Anomaly：** 某路由 **5 分钟**错误数相对近期基线异常高，并过最低活跃度检查（滤低流量噪音）。默认看 5xx，监视器可改 4xx；按路由和状态码分组。
- **Usage Anomaly：** **15 分钟**用量同时高于 24 小时均值和 7 天均值**超过 4 个标准差**，并过最低活跃度。指标含函数调用数、函数时长、CPU 时长、Fast Data Transfer、CDN 请求等。
- 启用 Observability Plus 后：错误异常要等 24 小时才开始，用量异常等 3 天，7 天均值不足 7 天时只用已有数据。
- 通知：邮件、Slack、webhook。首发文章说启用 Observability Plus 的团队不用配置就有异常告警。

**调查资格：**
- Low 不触发；监视器的严重度设置只控制通知，不影响调查资格。
- 自动调查要单独开：团队设置 → Agent → Investigations → "Investigate anomalies automatically"，选"全部项目"或"指定项目"。**Code Review 和 Investigations 分别启用。**
- 手动：告警详情页点 **Investigate**；**Investigate Again** 用最新数据重跑。关掉自动后手动和重新调查仍可用，也会产生费用。
- 过程在告警页**实时流式**显示。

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

**代价：** 低严重度的慢性问题要靠人或手动触发发现。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/investigation；https://vercel.com/docs/alerts；https://vercel.com/blog/vercel-agent-can-now-run-ai-investigations（2026-12-15 读）

</details>
