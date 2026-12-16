---
id: vcl-mcp-connections
node: stack.eve-skills
type: qa
step: 7
---
## Q
Vercel 栈里 MCP 怎么接入、凭据怎么不让模型看到？Vercel 对"把 API 逐个包成 MCP 工具"有什么看法？

## A
**连接由 harness 持有，模型只看到工具描述，看不到 URL 和令牌；凭据由 Vercel Connect 按任务铸短期令牌。**

**接入方式：**
- **AI SDK：** `@ai-sdk/mcp` 建 MCP 客户端，把远程服务器的工具变成 AI SDK 工具；HTTP 或 SSE 传输可传 `authProvider` 做 OAuth。文档要求只给批准的服务器发凭据，并校验发现到的授权服务器 URL。
- **自己做服务器：** `mcp-handler` 在 Next.js 里写 MCP server（如把 Sandbox 数据分析包成三个工具）。
- **eve 的 `connections/`：** 一个文件指向 MCP server 或 OpenAPI 文档；eve 发现工具、处理认证，**模型看不到 URL 和凭据**。

**Vercel Connect：** 每个系统集成一次；agent 每个任务铸一个短期令牌，权限只限明确授予的；每次动作可追溯"用户 → agent → 服务"，审计日志绑定到它代表的用户；对比常见的宽泛永不过期令牌，没人说得清谁授权了什么。

```mermaid
flowchart TD
  A["agent 要调用外部服务"] --> B["harness 持有连接配置"]
  B --> C["Connect 铸短期令牌"]
  C --> D["调用 MCP 或 API"]
  D --> E["审计：用户到服务"]
  A -.->|"模型只看工具描述"| F["看不到 URL 和令牌"]
```

**Vercel 的 MCP 设计观点（2025-09）：** 一个工具覆盖一个完整用户意图，而不是一个 API 端点一个工具。早期 MCP server 只是 API 镜像；LLM 每次对话从零开始，要自己发现工具、排序，导致重复编排和不一致。例："端到端部署项目"一个工具，比四个各管一段的好。

**20 个服务器：** 每个工具定义占上下文，越多越易选错；工具描述和结果来自第三方，当不可信输入（投毒、间接注入）；令牌按用户加作用域；中间结果别绕道模型。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/blog/agent-stack；https://ai-sdk.dev/docs/ai-sdk-core/mcp-tools；https://vercel.com/blog/the-second-wave-of-mcp-building-for-llms-not-developers（2026-12-15 读）

</details>
