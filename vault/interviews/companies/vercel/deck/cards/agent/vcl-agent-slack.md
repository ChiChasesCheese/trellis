---
id: vcl-agent-slack
node: agent.product
type: qa
step: 3
---
## Q
Vercel Agent 在 Slack 里是怎么设计的？线程、身份、审批、格式各有什么规则？

## A
**接入：** 在 Slack Marketplace 里装 Vercel 应用并选工作区，之后在加了应用的频道或线程里 `@Vercel`。外部共享（Slack Connect）频道里不会响应。**编辑已有消息加上 `@Vercel` 不会开始请求**，要发新消息。

**身份：** Agent 要知道是哪个 Vercel 用户在提问，才能在他的权限内工作。第一次 `@Vercel` 时如果需要识别，会出现 **Sign in with Vercel**（经 Vercel Connect 的 OAuth），登录同意后回到 Slack，**等待中的请求自动继续**。`@Vercel signout` 或 `logout` 撤销本工作区的授权。令牌被撤销时 Agent 连 Slack 都发不了，要在控制台重装集成。

**线程是上下文，也是团队范围：**
- Agent 读被提及的那个线程的上下文，所以一段讨论失败部署的对话可以直接变成调查加修复。
- 线程里来自多个人的消息是**上下文，不是授权**。只有发起请求的人或所选 Vercel 团队的其他成员能批准计划。
- 一个 Slack 工作区可以连多个 Vercel 团队，**每个线程在整个生命周期内只属于一个团队，不能切换**；频道里用临时选择器设置新线程的默认团队，私聊里选团队则立即切换。新线程的第一条消息里点名团队可以路由。别让 Agent 在对话中途切换团队。
- 团队选择只对新线程生效，不会改变已有线程。

**审批：** 与控制台同一套模型。读（项目、部署、日志、域名、环境变量）自动批准；改 Vercel 资源出计划等批准；创建或更新 GitHub PR 不需要计划批准。计划里列出任务和需要的权限；批准请求会过期，过期后 Agent 取消计划并发超时消息；每份计划只能批准或取消一次，之后控制被禁用；另一个成员批准时，批准的工作用**批准人的** Vercel 权限运行；恢复时只执行被批准的那份计划加批准人经过验证的范围内引导；回复里扩大目标、操作、权限或风险，会开新的审批，而不是沿用。

```mermaid
sequenceDiagram
  participant U as 用户
  participant S as Slack 应用
  participant V as Vercel 登录
  participant A as Agent
  U->>S: @Vercel 提问
  S->>V: Sign in with Vercel
  V-->>S: 授权完成
  S->>A: 恢复等待的请求
  A-->>U: 工作中状态
  A-->>U: 计划卡片
```

**输出格式：** 先发"工作中"状态，回答保持简洁；长结果拆成多条消息；回答结束后可能把图表、日志表、PR diff 视图作为单独的消息发出。可以发 `@Vercel stop` 中断。线程里不要贴令牌、密码、私钥，也不要把替换的 Slack 或 Vercel 凭据贴进去。

**其他：** Slack Code 频道给每个任务一个共享的 Agent 会话；与控制台共用每天 50 条免费消息。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/agent/chat；https://vercel.com/docs/agent/pricing（2026-12-15 读）

</details>
