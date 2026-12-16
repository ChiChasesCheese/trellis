---
id: vcl-news-eve-sdk
node: company.news
type: qa
step: 2
---
## Q
eve、Agent Stack、AI SDK 7 和 Workflow SDK 5 各是什么时候发布的、解决什么问题？它们之间怎么叠在一起？

## A
| 发布 | 日期 | 是什么 | 要点 |
|---|---|---|---|
| Agent Stack | 2026-06-20 | 构建、运行、扩展 agent 的一套积木 | 每个 agent 需要三种能力：接模型并在模型间路由（AI SDK 加 AI Gateway）、跨多步运行工作流（Workflow）、接系统和用户界面（Connect、Chat SDK）；避免绑定单一供应商、东拼西凑或自己造抽象 |
| eve 预览 | 2026-06-17 | 开源 agent 框架 | "一个 agent 就是一个目录"：模型、instructions.md、tools、skills（markdown 知识）、subagents；自带持久执行、沙箱计算、人工审批、子 agent、评估。Vercel 说这是它自己构建和运行 agent 的框架 |
| AI SDK 7 | 2026-06-25 | TypeScript 的 AI SDK，周下载超 1,600 万 | 五个方向：开发 agent（统一的 `reasoning` 选项、按工具隔离的类型化上下文、provider 文件和技能）、运行 agent（工具审批、持久化 `WorkflowAgent`、超时、沙箱）、接入已有 harness（Codex、Claude Code、Pi 等）、观测、文本之外（实时语音、视频）。它是 eve 的底层 |
| Workflow SDK 5 | 2026-11-12 | 持久工作流 | 上线一年多来"超过 40 亿步骤、7 亿次运行"；两类用法：自动化与 agent；每个负载端到端加密（AES-256-GCM，每个运行一把密钥），后端只存密文 |
| eve 1.0 | 2026-11-17 | 正式发布 | 开源；230 多次发布；harness（调用模型、运行工具、委派子 agent 的循环）归你所有；Workflow SDK 保存进度，崩溃后从最后完成的步骤继续；多人会话；Rillet 用它搭软件工厂，三个月发布速度翻三倍 |

```mermaid
flowchart TB
  A["AI SDK 7 模型循环"] --> B["eve 框架"]
  C["Workflow SDK 持久"] --> B
  D["Sandbox 代码执行"] --> B
  B --> E["部署到 Vercel"]
```

**叠加关系：** AI SDK 提供模型调用和 agent 循环；`WorkflowAgent` 把同一个循环放进 Workflow 变成持久的（每次模型调用和工具调用是一个步骤）；eve 在其上加目录约定、审批、子 agent、渠道和评估；部署到 Vercel 时 Workflows 负责持久执行，Sandbox 跑 agent 生成的代码。

**对 Agent 团队的含义：** JD 里的"持久状态""沙箱代码执行""技能"在这些积木里都有现成对应。但 Vercel 从没说过 Vercel Agent 自己是用 eve 或 `WorkflowAgent` 搭的，这只是合理的推测；面试里要把它当问题，不要当事实。

**要核对的细节：** eve 1.0 发布文没有 Vertex 的 92% 数字（只有 Ship 总结的 91%）；AI SDK 7 的 `HarnessAgent` 等细节本次只读了概览，没有读到每一节。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/agent-stack；https://vercel.com/blog/introducing-eve；https://vercel.com/blog/ai-sdk-7；https://vercel.com/blog/workflow-sdk-5；https://vercel.com/blog/eve-is-now-generally-available（2026-12-15 读）

</details>
