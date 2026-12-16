---
id: vcl-jd-duty-durable
node: role.jd
type: qa
step: 3
---
## Q
职责第二条"multi-step agent workflows … with durable state that survives crashes and timeouts"，对应哪些组件和数字？

## A
**一次调查或修复要跑几分钟，超过单个函数调用的时长上限，所以每个 step 要落进 Workflow 的事件日志，崩溃或超时后重放接着跑。**

原文："Architect multi-step agent workflows that coordinate tools, APIs, and sandboxed code execution, with durable state that survives crashes and timeouts"

**三块：**
- **协调工具和 API：** AI SDK 的 tool（zod 输入、`execute`、审批）、MCP、GitHub App 的 PR 操作、带作用域令牌的 Vercel API；每个调用要有超时、重试和幂等。
- **沙箱里执行代码：** Vercel Sandbox（每个沙箱一台 microVM）；harness 和生成的代码跑在不同安全上下文，密钥由防火墙注入。
- **持久状态：** Workflow SDK（事件日志加重放）、`WorkflowAgent`（把 agent 循环放进 workflow）、`durable-harness`（意图加结果的日志）。

**时长：** 函数调用默认 300 秒，Pro 与 Enterprise 最大 800 秒，另有 1800 秒 beta 扩展；超过返回 504。Workflow 把每个 step 放进各自的函数调用，整个 run 没有时长上限，sleep 和等审批也不占算力。

**事件与载荷上限：** 默认运行时每个 run 25,000 个事件；单次重放最长 240 秒；每个 step 载荷最大 50 MB。我的估算（非 Vercel 数字）：模型调用 step 加工具 step 一轮约 6 个事件，25,000 ÷ 6 ≈ 4,000 轮，够大多数调查；长期会话要用 QuickJS 运行时或拆子 workflow。

**公开资料没有的：** Vercel Agent 自己是否用 Workflow、什么粒度（一个调查一个 run？每个模型调用一个 step？）。讲"我会怎么切"，不要说"他们就是这样"。

**设计问题：** 调查跑到一半部署了新版 Agent 代码：run 默认留在创建它的部署上，不受新代码影响；但修了 bug 后旧 run 仍跑旧逻辑，要取消或迁移。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/functions/limitations；https://vercel.com/docs/workflows；https://vercel.com/blog/making-every-harness-durable（2026-12-15 读）

</details>
