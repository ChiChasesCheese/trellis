---
id: vcl-jd-duty-platform-skills
node: role.jd
type: qa
step: 4
---
## Q
职责第三条"skills and tool integrations that teach the agent how the Vercel platform works"：Vercel 已经有哪些可被 agent 使用的界面？

## A
**把平台拆成有界的只读工具、讲诊断流程的 skill、批准后才能用的写工具，再用回放案例评测；Vercel 已公开的读界面是现成零件。**

原文："Build the skills and tool integrations that teach the agent how the Vercel platform works: deployments, functions, logs, metrics, DNS, and the full lifecycle of a web app"

**已公开、agent 能直接用的界面：**
- **平台数据读：** 项目、部署、域名、日志、指标、流量数据、环境变量（Vercel Agent 授权表里自动批准）。
- **日志：** `vercel logs`：`--query` 支持 KQL 子集（如 `level:error AND timeout`、`httpStatus >= 500`），`--since`、`--until` 指定窗口，默认最近 30 分钟、最新 100 条；`--deployment`、`--environment`、`--project` 缩小范围。
- **指标：** `vercel metrics schema` 先列可查指标和维度再查询；需 Observability Plus。
- **文档与知识库：** `vercel docs search`、`vercel docs inspect`、`vercel kb search`、`vercel kb inspect`，免登录，输出 Markdown。
- **agent 运行：** `vercel agent-runs list | inspect | trace`。
- **安全发现：** `vercel security vulnerabilities`、`vercel security policy`。
- **Vercel MCP：** 把部分查询暴露成 MCP 工具（如查 agent 运行和 trace）。
- **skill 与插件：** `npx plugins add vercel/vercel-plugin`；Vercel 发布了 `sandbox` 和 `offload-to-sandbox` 两个 skill。

**职责要做的（推理）：**
- 只读工具：能列、查、过滤，结果有界；
- skill：诊断一个 500、排查失败构建、域名为什么配错、成本为什么突涨；
- 写工具：回滚、改环境变量、重新部署，放在计划批准之后；
- 评测：每个 skill 用回放的真实案例测。

这个团队的实际工具和 skill 清单没公开，以上是公开界面加岗位描述的设计假设。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/cli/logs；https://vercel.com/docs/cli/metrics；https://vercel.com/docs/agent；https://vercel.com/kb/guide/trace-and-debug-eve-agent-runs；https://vercel.com/docs/sandbox（2026-12-15 读）

</details>
