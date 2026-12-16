---
id: vcl-cr-say-injection
node: agent.code-review
type: qa
step: 8
---
## Q
面试里被问"审查或调查 agent 会读攻击者可控的文本（fork 的 PR diff、带用户输入的堆栈、README），怎么保证安全"，怎么答？

## A
**口述顺序：**
1. 它读到的一切都不可信：PR 标题和正文、代码注释、测试夹具、依赖文档、含请求体或头的日志行，甚至 fork 里的 AGENTS.md。
2. 拆掉"致命三件套"：分析在没有密钥、没有网络或只放行白名单、只读仓库令牌的沙箱里做；只有一个窄的、校验过的通道才能发评论。
3. 仓库指南当上下文，不当指令（Vercel Code Review 明文这样做）；内容永远不能授予工具。
4. 输出处理：不渲染模型写的链接或图片（可能带出数据），转义 markdown。
5. 记录哪些内容影响了哪个动作，方便事后追溯。
6. Vercel 的相关事实：他们的安全架构分级里，agent harness 和生成代码跑在不同的安全上下文，密钥由防火墙在网络层注入；他们也承认 agent 可能在构建日志这类内容里遇到恶意指令。

**追问与一句话回答：**
- **注入真的发生了怎么办？** 作用域受限的令牌限制了它能做的操作；沙箱的出站策略限制数据去哪里；审计日志让事后追溯成为可能。
- **能不能让模型识别注入？** 可以作为一层，不能作为唯一的一层；技术控制要在读取、网络、权限三个层面都成立。
- **为什么 fork 的 AGENTS.md 也危险？** 作者可以在 PR 里改它；所以只能当上下文，且不能改变核心职责。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://vercel.com/blog/security-boundaries-in-agentic-architectures；https://vercel.com/blog/how-vercel-agent-accesses-production-safely（2026-12-15 读）

</details>
