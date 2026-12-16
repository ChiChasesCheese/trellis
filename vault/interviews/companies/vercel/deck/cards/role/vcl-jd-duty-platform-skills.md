---
id: vcl-jd-duty-platform-skills
node: role.jd
type: qa
step: 4
---
## Q
职责第三条"skills and tool integrations that teach the agent how the Vercel platform works"：Vercel 已经有哪些可被 agent 使用的界面？

## A
**原文：** "Build the skills and tool integrations that teach the agent how the Vercel platform works: deployments, functions, logs, metrics, DNS, and the full lifecycle of a web app"

**Vercel 公开的、agent 能直接用的界面：**
- **读平台数据（Vercel Agent 的授权表里自动批准的读）：** 项目、部署、域名、日志、指标、流量数据、环境变量。
- **日志：** CLI `vercel logs`：支持 KQL 子集的 `--query`（如 `level:error AND timeout`、`httpStatus >= 500`）、`--since` 和 `--until` 指定窗口；默认最近 30 分钟、最新 100 条；用 `--deployment`、`--environment`、`--project` 缩小范围。
- **指标：** `vercel metrics schema` 先列出能查的指标和维度，再查询；需要 Observability Plus。
- **文档与知识库：** `vercel docs search "<关键词>"` 和 `vercel docs inspect <页>`、`vercel kb search` 和 `vercel kb inspect`，不需要登录，输出 Markdown，可以直接给 agent 读。
- **agent 运行：** `vercel agent-runs list | inspect | trace`。
- **安全发现：** `vercel security vulnerabilities`、`vercel security policy`。
- **Vercel MCP：** 把部分查询暴露成 MCP 工具（例如查 agent 运行和 trace）。
- **skill 与插件：** `npx plugins add vercel/vercel-plugin`；Vercel 发布了 `sandbox` 和 `offload-to-sandbox` 两个 skill。

**这条职责要做的事（推理）：** 把"部署、函数、日志、指标、DNS、整个生命周期"拆成：
- 只读工具：能列、能查、能过滤、结果有界；
- 过程性知识（skill）：怎么诊断一个 500、怎么排查失败的构建、域名为什么配置错、成本为什么突然涨；
- 写工具：回滚、改环境变量、重新部署，放在计划批准之后；
- 评测：每个 skill 用回放的真实案例测。

公开资料没有描述这个团队实际的工具清单和 skill 清单，以上是用公开的界面加岗位描述做出的设计假设。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/cli/logs；https://vercel.com/docs/cli/metrics；https://vercel.com/docs/agent；https://vercel.com/kb/guide/trace-and-debug-eve-agent-runs；https://vercel.com/docs/sandbox（2026-12-15 读）

</details>
