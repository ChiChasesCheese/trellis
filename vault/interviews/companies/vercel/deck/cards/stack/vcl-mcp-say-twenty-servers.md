---
id: vcl-mcp-say-twenty-servers
node: stack.eve-skills
type: qa
step: 11
---
## Q
面试里被问"你接了 20 个 MCP 服务器，会坏在哪？安全姿态是什么"，怎么答？

## A
**口述顺序：**
1. 上下文成本：每个工具定义都占窗口（粗略经验值每个约几百 token），工具越多越容易选错；只加载任务需要的，或让代码执行去按需发现工具。
2. 工具描述和工具结果都来自第三方，是不可信输入：工具投毒、间接注入。
3. 远程服务器要真认证：按用户加作用域的令牌，模型自己不能看到凭据。Vercel 的做法有两层：eve 的 `connections/` 由 harness 代理连接，模型看不到 URL 和令牌；Vercel Connect 为每个任务发短期、限作用域的令牌，审计日志绑定到它代表的用户。
4. 设计工具时覆盖完整意图，而不是一个端点一个工具（Vercel 的 MCP 文章的观点）。
5. 中间结果不要绕道模型：在沙箱里用代码处理，只返回小结果。
6. 写操作类工具要有审批，读写分开授权。

**追问与一句话回答：**
- **工具太多怎么办？** 按任务类型预选子集（`activeTools`）、分层子 agent、按需搜索工具。
- **怎么防工具投毒？** 固定并审核服务器版本和描述、对工具描述变更告警、输出走校验、最小权限。
- **用户 A 的令牌会不会被用户 B 的请求用到？** 令牌按用户铸造并绑定到会话和任务，不在共享环境里存放。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/blog/agent-stack；https://vercel.com/blog/the-second-wave-of-mcp-building-for-llms-not-developers（2026-12-15 读）

</details>
