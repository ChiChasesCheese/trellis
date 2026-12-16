---
id: vcl-eve-overview
node: stack.eve-skills
type: qa
step: 1
---
## Q
eve 是什么？一个 eve agent 的目录里有哪些部分，各自对应 agent 的什么能力？

## A
**定位：** eve 是 Vercel 开源的 agent 框架，Vercel 说这是他们自己构建和运行 agent 用的框架。思路类比 Next.js：Next.js 把"文件夹变成路由"，eve 把"文件变成能力"，由框架接管 agent 循环。

**"一个 agent 就是一个目录"：** 文件名和位置就是定义。静态文件在构建时被收集；但 eve 也有运行时才计算的能力（`defineDynamic`，见 skill 相关的卡片），所以"目录=构建时固定"只对静态文件成立。

```mermaid
flowchart TD
  A["agent 目录"] --> B["agent.ts：模型"]
  A --> C["instructions.md"]
  A --> D["tools：一个文件一个工具"]
  A --> E["skills：按需加载的 md"]
  A --> F["subagents"]
  A --> G["channels"]
  A --> H["schedules"]
  A --> I["connections"]
```

- **`agent.ts`：** `defineAgent({ model })`，模型走 AI Gateway，可配回退（fallback）和压缩（compaction）。
- **`instructions.md`：** 系统提示，每次模型调用前都放在最前面。
- **`tools/`：** 每个工具一个 TypeScript 文件，文件名就是工具名；输入用 zod 描述。审批用字段 **`approval`**，取值来自 `eve/tools/approval`：`never()`（省略时的默认）、`once()`（本会话内记住一次批准）、`always()`、`auto()`（让决策模型判断这次调用是放行还是要人批）、`steered()`（别人的消息加入了正在跑的回合时才问发起人），或一个自定义策略。注意 `needsApproval` 是 AI SDK 和 `WorkflowAgent` 的字段名，eve 发布文章里的早期例子用过它，别混用。
- **`skills/`：** markdown 文件或带 `SKILL.md` 的目录，遵循 Agent Skills 标准；`description` 告诉模型何时加载。eve 把每个 skill 的名称和描述列在系统提示里，模型匹配时用 `eve__skill({ name })` 加载，正文成为这次调用的结果；加载只增加指令，不增加工具。`deferred: true` 的 skill 不进系统提示，模型要用 `eve__search` 搜到才加载。
- **`subagents/`：** 声明式子 agent 是同样形状的子目录，有自己的指令、工具、连接、skills 和 `sandbox/`，**什么都不从根 agent 继承**；它没有 `channels/` 和 `schedules/`（这两个只属于根 agent）。另有内置的 `agent` 工具：启动一份根 agent 的副本，共享根的沙箱和工具，对话从空开始。子 agent 从干净上下文开始，做完把结果交回。
- **`channels/`：** 同一个 agent 服务多个入口。HTTP 默认开启，另有 Slack、Discord、Teams、Telegram、Twilio、GitHub、Linear，`defineChannel` 写自定义入口；一个 channel 可以交给另一个。
- **`schedules/`：** 定时（cron）触发，agent 自己行动。
- **`connections/`：** 一个文件指向 MCP server 或带 OpenAPI 文档的 API；eve 发现远程工具并交给模型，**模型看不到连接的 URL 和凭据**；交互式 OAuth 和令牌刷新由 Vercel Connect 处理。
- 评测在 `evals/` 下，也是文件。

**与 Vercel Agent 的关系：** 公开资料没有说 Vercel Agent 是用 eve 做的。eve 是 Vercel 对外推荐的 agent 做法，岗位描述里的概念（skills、子 agent、多入口、审批）在 eve 里都有对应，所以它是理解这个团队可能怎么想问题的参照，不是他们的实现说明。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/docs/frameworks/agents/eve；https://eve.dev/docs/skills；https://eve.dev/docs/subagents；https://eve.dev/docs/human-in-the-loop（2026-12-15 读）

</details>
