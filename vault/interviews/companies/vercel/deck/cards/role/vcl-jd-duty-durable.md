---
id: vcl-jd-duty-durable
node: role.jd
type: qa
step: 3
---
## Q
职责第二条"multi-step agent workflows … with durable state that survives crashes and timeouts"，对应哪些组件和数字？

## A
**原文：** "Architect multi-step agent workflows that coordinate tools, APIs, and sandboxed code execution, with durable state that survives crashes and timeouts"

**拆成三块：**
- **协调工具和 API：** AI SDK 的 tool（zod 输入、`execute`、审批）、MCP、GitHub App 的 PR 操作、带作用域令牌的 Vercel API；每个调用要有超时、重试和幂等。
- **沙箱里执行代码：** Vercel Sandbox（每个沙箱一台 microVM）；agent 的 harness 和生成的代码跑在不同的安全上下文，密钥由防火墙注入。
- **扛住崩溃和超时的持久状态：** Workflow SDK（事件日志加重放）、`WorkflowAgent`（把 agent 循环放进 workflow）、`durable-harness`（意图加结果的日志）。

**为什么必须有持久层：** 一个函数调用有时长上限：默认 300 秒，Pro 与 Enterprise 最大 800 秒，另有 1800 秒的 beta 扩展；超过就返回 504。一次调查或一次修复动辄几分钟，单个请求撑不住。Workflow 把每个 step 放在各自的函数调用里（每个 step 受函数时长限制），而整个 run 没有时长上限，sleep 和等审批也不占算力。

**要知道的上限：** 默认运行时每个 run 25,000 个事件；单次重放最长 240 秒；每个 step 的载荷最大 50 MB。按每个 step 3 个事件估算（一个模型调用 step 加一个工具 step，共约 6 个事件一轮，25,000 ÷ 6 ≈ 4,000 轮，这是估算，不是 Vercel 的数字），足以覆盖大多数调查，但长期会话要用 QuickJS 运行时或拆子 workflow。

**公开资料没有的：** Vercel Agent 自己是否用 Workflow、用了什么粒度（一个调查一个 run？每个模型调用一个 step？）。可以讲"我会怎么切"，不要说"他们就是这样"。

**一个可以展开的设计问题：** 调查跑到一半，部署了新版本的 Agent 代码。Workflow 默认让 run 留在创建它的部署上，新代码不影响在途的 run；但这也意味着修了 bug 之后，旧 run 仍在跑旧逻辑，要取消或迁移。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/functions/limitations；https://vercel.com/docs/workflows；https://vercel.com/blog/making-every-harness-durable（2026-12-15 读）

</details>
