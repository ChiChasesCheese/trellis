---
id: vcl-pos-timeline
node: company.positioning
type: qa
step: 1
---
## Q
Vercel 的自我定位怎么从 frontend cloud 变成 AI Cloud 再变成 agentic infrastructure？每一次改名背后发布了什么产品，证据是什么？

## A
**三个阶段：**

| 阶段 | 说法与出处 | 当时的产品与动作 |
|---|---|---|
| 前端云 | 早期口径（本次没有读到原话，不引用具体年份）；创始洞察是让所有人用上大公司内部的基础设施 | 开源 Next.js；2023 年提出 framework-defined infrastructure：由框架代码自动推出基础设施 |
| AI Cloud | 2025-09-30 Series F 博文：「Towards the AI Cloud」，"从像素到 token"，"我们过去造页面，现在要造 agent" | AI SDK（周下载超 300 万）、AI Gateway、Fluid compute（2025-04-23 起新项目默认）、Sandbox、Workflow、v0；同月 Vercel Agent 公测，技能是 AI 代码审查，在 Sandbox 里验证修复 |
| Agentic infrastructure | 2026-04-09 博文「Agentic Infrastructure」；"关于"页现在写"agentic infrastructure for every app and agent" | 2026-06 的 Agent Stack 与 eve（开源 agent 框架）、Vercel for Enterprise Apps and Agents；2026-07-21 新的 Vercel Agent（对话、调查、有自己身份和计划式权限）；Sandbox 持久化、Drives、Connect、Daemons 等 |

**三部分的含义（Agentic Infrastructure 博文）：**
1. 给编码 agent 部署的基础设施：agent 写完功能需要一个 URL 来运行和验证，所以不可变部署、每次提交的预览 URL、即时回滚成了机器驱动开发的前提；Vercel 的 CLI、API、MCP 服务器和 Git 集成给 agent 提供确定性的部署面。
2. 构建和运行 agent 的基础设施：长时间执行、多步编排、模型路由、成本控制、沙箱化执行、防滥用，对应 AI SDK、AI Gateway、Fluid compute、Workflows 和 Queues、Sandbox、Observability。
3. 自身是 agentic 的基础设施：因为平台同时看到代码、模型调用和运行时行为，延迟尖峰或模型供应商丢请求时，平台自己去调查、查可观测数据、读日志和源码、做根因分析，并在隔离沙箱里评审修复；博文明确说现在仍有人批准在回路中。

**可验证的数据点（都是 Vercel 自己说的）：**
- 博文（2026-04-09）写，在发文前三个月里每周部署翻倍，由 agent 驱动；当时超过 30% 的部署由编码 agent 发起，比六个月前增长 1000%，文末补充到 2026 年 9 月这个占比超过 50%。
- 由编码 agent 部署的项目调用 AI 推理供应商的可能性是人部署的项目的 20 倍。
- Ship 2026 总结：过去 12 个月 agent 触发的部署增长 28 倍，Vercel 有 200 多个 CLI 命令供 agent 操作整个平台。

**读这段历史时要小心：** 改名日期是近似的。"agentic infrastructure"首次使用的确切日期这次没有找到，只确认 2026-04-09 的博文用了它，2026 年 10 月的 Ship 总结里已是主口径。这个口径是营销语言，数字是 Vercel 自己的统计，没有独立验证。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/series-f；https://vercel.com/blog/agentic-infrastructure；https://vercel.com/about；https://vercel.com/blog/vercel-ship-2026-recap；https://vercel.com/blog/framework-defined-infrastructure；https://vercel.com/blog/vercel-agent（2026-12-15 读）

</details>
