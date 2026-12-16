---
id: vcl-mcp-connections
node: stack.eve-skills
type: qa
step: 7
---
## Q
Vercel 栈里 MCP 怎么接入、凭据怎么不让模型看到？Vercel 对"把 API 逐个包成 MCP 工具"有什么看法？

## A
**接入方式：**
- **AI SDK：** 在 `@ai-sdk/mcp` 里建 MCP 客户端，把远程服务器的工具变成 AI SDK 的工具；HTTP 或 SSE 传输可以传 `authProvider` 做 OAuth。文档要求只给批准的服务器地址发凭据，并且校验发现到的授权服务器 URL。
- **自己做服务器：** `mcp-handler` 在 Next.js 里写 MCP server（例如把 Sandbox 数据分析包成三个工具）。
- **eve 的 `connections/`：** 一个文件指向 MCP server 或 OpenAPI 文档；eve 发现工具，处理认证，**模型看不到连接的 URL 和凭据**。

**凭据怎么不暴露（Vercel Connect）：** 每个系统集成一次；agent 为每个任务铸造一个短期令牌，权限只限你明确授予的；每次动作能追溯"用户 → agent → 服务"，审计日志把调用绑定到它代表的用户。对比常见做法：给 agent 一个宽泛的长期令牌，永不过期，没人说得清是谁授权了哪个动作。

```mermaid
flowchart TD
  A["agent 要调用外部服务"] --> B["harness 持有连接配置"]
  B --> C["Connect 铸短期令牌"]
  C --> D["调用 MCP 或 API"]
  D --> E["审计：用户到服务"]
  A -.->|"模型只看工具描述"| F["看不到 URL 和令牌"]
```

**Vercel 的 MCP 设计观点（2025-09）：** 早期 MCP server 只是 API 的镜像，一个端点一个工具。问题是 LLM 每次对话从零开始，没有长期状态，要自己发现有哪些工具、怎么按顺序用，导致重复编排和不一致。更好的做法：一个工具覆盖完整的用户意图，例如"端到端部署项目"一个工具，比四个各管一段的工具好。

**20 个 MCP 服务器会出什么问题：** 每个工具定义都占上下文，工具越多越容易选错；工具描述和工具结果来自第三方，要当不可信输入（工具投毒、间接注入）；远程服务器要真正的认证，令牌按用户加作用域；中间结果尽量不要绕道模型，用代码在沙箱里搬运。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/blog/agent-stack；https://ai-sdk.dev/docs/ai-sdk-core/mcp-tools；https://vercel.com/blog/the-second-wave-of-mcp-building-for-llms-not-developers（2026-12-15 读）

</details>
