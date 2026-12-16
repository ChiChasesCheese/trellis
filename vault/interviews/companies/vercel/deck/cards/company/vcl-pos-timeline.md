---
id: vcl-pos-timeline
node: company.positioning
type: qa
step: 1
---
## Q
Vercel 的自我定位怎么从 frontend cloud 变成 AI Cloud 再变成 agentic infrastructure？每一次改名背后发布了什么产品，证据是什么？

## A
**前端云（Next.js）→ 2025-09 的 AI Cloud → 2026-04 的 agentic infrastructure，每次改名都跟着一批产品发布；日期近似，数字都是 Vercel 自己的统计。**

| 阶段 | 说法与出处 | 当时的产品与动作 |
|---|---|---|
| 前端云 | 早期口径（没读到原话，不引年份）；创始洞察是让所有人用上大公司内部的基础设施 | 开源 Next.js；2023 年提出 framework-defined infrastructure：由框架代码自动推出基础设施 |
| AI Cloud | 2025-09-30 Series F 博文「Towards the AI Cloud」："从像素到 token"，"我们过去造页面，现在要造 agent" | AI SDK（周下载超 300 万）、AI Gateway、Fluid compute（2025-04-23 起新项目默认）、Sandbox、Workflow、v0；同月 Vercel Agent 公测，技能是 AI 代码审查，在 Sandbox 里验证修复 |
| Agentic infrastructure | 2026-04-09 博文「Agentic Infrastructure」；"关于"页现写"agentic infrastructure for every app and agent" | 2026-06 Agent Stack 与 eve、Vercel for Enterprise Apps and Agents；2026-07-21 新 Vercel Agent（对话、调查、有自己身份和计划式权限）；Sandbox 持久化、Drives、Connect、Daemons 等 |

**三部分（Agentic Infrastructure 博文）：**
1. **给编码 agent 部署：** agent 写完功能需要一个 URL 来运行和验证，所以不可变部署、每次提交的预览 URL、即时回滚是前提；CLI、API、MCP 服务器和 Git 集成给 agent 确定性的部署面。
2. **构建和运行 agent：** 长时间执行、多步编排、模型路由、成本控制、沙箱执行、防滥用，对应 AI SDK、AI Gateway、Fluid compute、Workflows 和 Queues、Sandbox、Observability。
3. **自身 agentic：** 平台同时看到代码、模型调用和运行时行为，延迟尖峰或供应商丢请求时自己调查、读日志和源码、做根因分析，并在隔离沙箱评审修复；博文明确说仍有人批准在回路中。

**数据点（Vercel 自述）：**
- 博文（2026-04-09）：发文前三个月每周部署翻倍，由 agent 驱动；超过 30% 的部署由编码 agent 发起，比六个月前增长 1000%，文末补充到 2026 年 9 月超过 50%。
- 编码 agent 部署的项目调用 AI 推理供应商的可能性是人部署项目的 20 倍。
- Ship 2026 总结：过去 12 个月 agent 触发的部署增长 28 倍，200 多个 CLI 命令供 agent 操作平台。

**小心：** 改名日期近似；"agentic infrastructure"首次使用日期没找到，只确认 2026-04-09 博文用了、2026-10 Ship 总结已是主口径；营销语言，数字无独立验证。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/series-f；https://vercel.com/blog/agentic-infrastructure；https://vercel.com/about；https://vercel.com/blog/vercel-ship-2026-recap；https://vercel.com/blog/framework-defined-infrastructure；https://vercel.com/blog/vercel-agent（2026-12-15 读）

</details>
