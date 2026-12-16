---
id: vcl-eve-overview
node: stack.eve-skills
type: qa
step: 1
---
## Q
eve 是什么？一个 eve agent 的目录里有哪些部分，各自对应 agent 的什么能力？

## A
**eve 是 Vercel 开源的 agent 框架，类比 Next.js：Next.js 把"文件夹变成路由"，eve 把"文件变成能力"，由框架接管 agent 循环。Vercel 说这是他们自己构建和运行 agent 用的。**

一个 agent 就是一个目录，文件名和位置就是定义。静态文件构建时收集；也有运行时才计算的能力（`defineDynamic`，见 skill 相关卡片），所以"构建时固定"只对静态文件成立。

```mermaid
flowchart TD
  A["agent 目录"] --> X["模型、指令、工具、skills"]
  X --> B["agent.ts<br/>模型"]
  X --> C["instructions<br/>.md"]
  X --> D["tools/<br/>一文件<br/>一工具"]
  X --> E["skills/<br/>按需加载"]
  C ~~~ Y
  A --> Y["子 agent、入口、定时、连接"]
  Y --> F["sub-<br/>agents/"]
  Y --> G["channels/"]
  Y --> H["schedules/"]
  Y --> I["connec-<br/>tions/"]
```

- **`agent.ts`：** `defineAgent({ model })`，模型走 AI Gateway，可配回退（fallback）和压缩（compaction）。
- **`instructions.md`：** 系统提示，每次模型调用前放最前。
- **`tools/`：** 一个 TypeScript 文件一个工具，文件名即工具名，输入用 zod。审批用字段 **`approval`**（来自 `eve/tools/approval`）：`never()`（默认）、`once()`（本会话记住一次批准）、`always()`、`auto()`（决策模型判断放行或要人批）、`steered()`（别人的消息加入进行中的回合时才问发起人），或自定义策略。`needsApproval` 是 AI SDK 和 `WorkflowAgent` 的字段名，别混用。
- **`skills/`：** markdown 或带 `SKILL.md` 的目录（Agent Skills 标准）；`description` 告诉模型何时加载。名称和描述列在系统提示里，匹配时用 `eve__skill({ name })` 加载，正文成为这次调用结果；只增加指令不增加工具。`deferred: true` 的不进系统提示，要用 `eve__search` 搜到才加载。
- **`subagents/`：** 同形状的子目录，有自己的指令、工具、连接、skills 和 `sandbox/`，**什么都不从根继承**，也没有 `channels/` 和 `schedules/`。另有内置 `agent` 工具：启动根 agent 的副本，共享根的沙箱和工具，对话从空开始。
- **`channels/`：** 同一 agent 服务多入口。HTTP 默认开，另有 Slack、Discord、Teams、Telegram、Twilio、GitHub、Linear，`defineChannel` 写自定义；channel 可交给另一个。
- **`schedules/`：** cron 触发，agent 自己行动。
- **`connections/`：** 一个文件指向 MCP server 或带 OpenAPI 的 API；eve 发现远程工具交给模型，**模型看不到连接的 URL 和凭据**；交互式 OAuth 和令牌刷新由 Vercel Connect 处理。
- 评测在 `evals/`，也是文件。

**与 Vercel Agent：** 公开资料没说 Vercel Agent 用 eve 做。岗位描述的概念（skills、子 agent、多入口、审批）在 eve 里都有对应，它是理解这个团队怎么想问题的参照，不是实现说明。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/docs/frameworks/agents/eve；https://eve.dev/docs/skills；https://eve.dev/docs/subagents；https://eve.dev/docs/human-in-the-loop（2026-12-15 读）

</details>
