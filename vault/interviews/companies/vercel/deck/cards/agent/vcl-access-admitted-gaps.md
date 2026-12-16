---
id: vcl-access-admitted-gaps
node: agent.access
type: qa
step: 3
---
## Q
Vercel 自己承认"计划即权限"的哪些地方还不够？读内容里的恶意指令怎么影响它？

## A
**根本约束：模型非确定，不能靠它每次选对 scope 或识破恶意指令；安全要靠"错一次代价多大"。Vercel 公开承认的缺口如下。**

- **选 scope：** 请求太少任务卡住，太多授权超出需要。任务级指引和 scope 名校验只能抓无效名，有效的 scope 仍可能偏宽。
- **描述工作：** 计划要说清拟做的改动和令牌真正限制了什么；只给 scope 名等于让用户自己推后果。
- **理解拒绝：** 缺 scope、资源不对、本就该拒，三者要分清，再决定是否请求更多权限。
- **多资源动作：** 绑域名可能要域名加项目权限；暂存防火墙规则和发布它级别不同，scope 要能区分。
- **只读基线也泄露：** 基线含环境变量读取（自动批准）。选它是为了让 Agent 先调查再要批准，需持续复查；别的系统可能要更窄基线，并单独控制读到的信息去向。
- **恶意内容：** Agent 可能在构建日志等读到的内容里遇到恶意指令。有作用域的凭据限制**能做哪些操作**，但被允许的操作仍可能造成伤害，所以要与沙箱隔离、网络策略、密钥处理、限速、审计日志、服务授权叠加。
- **重新部署：** 权限对了，所选提交是否安全可发布仍要判断，用户需要足够信息。

**兜底（"anti-fragile infrastructure"）：** 不可变部署每次都保留，坏的一个只需回滚一次。这是 Vercel 多年降低错误成本的基础设施，不是为 agent 造的，却正是自主系统需要的护栏。

**Agent 与生成代码的隔离分级：**
1. 零边界（默认）：agent、密钥、文件系统、生成代码在同一安全上下文。
2. 只加密钥注入代理：防密钥被拿走，防不了运行时被滥用。
3. 同一沙箱：保护环境，保护不了 agent 免受自己生成的代码。
4. harness 和生成代码在**不同的计算与安全上下文**。
5. 4 加密钥注入（推荐）。

工具要窄：给客服 agent 只限某一位客户数据的工具，而不是接受客户 id 参数的工具，参数会被注入污染。

**别断言：** Vercel Agent 文章称沙箱是"ephemeral Firecracker microVM"，Sandbox 文档说默认持久。面试讲机制，不对"临时/持久"下断言。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/how-vercel-agent-accesses-production-safely；https://vercel.com/blog/vercel-agent；https://vercel.com/blog/security-boundaries-in-agentic-architectures（2026-12-15 读）

</details>
