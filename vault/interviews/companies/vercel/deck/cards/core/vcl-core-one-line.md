---
id: vcl-core-one-line
node: core
type: qa
step: 1
---
## Q
Vercel Agent 团队做的是什么？用一句话加一张图说清楚。

## A
**一句话：** 把"一个读过你日志的资深基础设施工程师"做成产品：在 Vercel 上替用户排查事故、修失败的构建、审代码、回答关于线上应用的问题；要改东西，先经人批准。

```mermaid
flowchart TD
  T["触发：告警、PR、构建失败、提问"] --> L["agent 循环：选下一个工具"]
  L --> R["只读：日志、指标、部署、代码"]
  L --> S["Sandbox：复现、跑测试"]
  R --> C["结论，附证据"]
  S --> C
  C --> W["要改：出计划，<br/>人批准，发短期令牌"]
  C --> U["入口：PR、Slack、CLI"]
```

**现在的产品：** 公开测试版（Pro 和 Enterprise），六项能力：Chat、Code Review、Security Review、Investigations（告警后自动调查）、Installation（开 PR 接入 Vercel 产品）、Flag cleanup。岗位要做的是把它们统一成**一个** agent，出现在每个入口，能多步推理、在 Sandbox 里执行代码、替用户采取真实动作。

**用的零件，都是 Vercel 自己的产品：** AI SDK 跑 agent 循环；AI Gateway 统一调用各家模型，出故障时切换；Workflow 让一次运行在崩溃后接着跑；Sandbox 隔离执行代码；skills 按需把"Vercel 平台怎么工作"的知识交给 agent。

**难点不在调用模型，而在让一个会犯错的模型在生产里可信。** 拆开是五个硬约束：输出不可信，任务比进程活得久，动作有破坏力，上下文有限且贵，信任来自有用且可控。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent；https://vercel.com/blog/vercel-agent；https://job-boards.greenhouse.io/vercel/jobs/6264524004（2026-12-15 读）

</details>
