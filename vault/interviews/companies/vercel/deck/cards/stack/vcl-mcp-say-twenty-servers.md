---
id: vcl-mcp-say-twenty-servers
node: stack.eve-skills
type: qa
step: 11
---
## Q
面试里被问"你接了 20 个 MCP 服务器，会坏在哪？安全姿态是什么"，怎么答？

## A
**会坏在上下文、不可信的第三方文本和凭据三处。**
1. 上下文成本：每个工具定义占窗口（经验值每个约几百 token），越多越易选错；只加载任务需要的，或让代码执行按需发现工具。
2. 工具描述和结果都来自第三方，是不可信输入：工具投毒、间接注入。
3. 远程服务器要真认证：按用户加作用域的令牌，模型看不到凭据。Vercel 两层：eve 的 `connections/` 由 harness 代理连接；Vercel Connect 每个任务发短期、限作用域的令牌，审计日志绑定到代表的用户。
4. 工具覆盖完整意图，不是一个端点一个工具（Vercel MCP 文章的观点）。
5. 中间结果不绕道模型：沙箱里用代码处理，只返回小结果。
6. 写操作工具要审批，读写分开授权。

**追问：**
- **工具太多？** 按任务类型预选子集（`activeTools`）、分层子 agent、按需搜索工具。
- **防工具投毒？** 固定并审核服务器版本和描述，描述变更告警，输出走校验，最小权限。
- **用户 A 的令牌会被 B 用到吗？** 令牌按用户铸造、绑定会话和任务，不放共享环境。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/blog/agent-stack；https://vercel.com/blog/the-second-wave-of-mcp-building-for-llms-not-developers（2026-12-15 读）

</details>
