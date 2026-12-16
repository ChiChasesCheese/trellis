---
id: vcl-agent-slack
node: agent.product
type: qa
step: 3
---
## Q
Vercel Agent 在 Slack 里是怎么设计的？线程、身份、审批、格式各有什么规则？

## A
**Slack 只是另一个入口：身份靠 Sign in with Vercel，线程是上下文而不是授权，审批和控制台同一套，批准人用自己的权限执行。**

**接入：** Slack Marketplace 装 Vercel 应用并选工作区，在加了应用的频道或线程 `@Vercel`。外部共享（Slack Connect）频道不响应。**编辑旧消息加 `@Vercel` 不触发**，要发新消息。

**身份：** Agent 要知道谁在问才能在他的权限内工作。首次需要识别时出现 **Sign in with Vercel**（经 Vercel Connect 的 OAuth），同意后回 Slack，**等待中的请求自动继续**。`@Vercel signout` 或 `logout` 撤销本工作区授权。令牌被撤销时 Agent 连 Slack 都发不了，要在控制台重装集成。

**线程：**
- Agent 读被提及线程的上下文，讨论失败部署的对话可直接变成调查加修复。
- 多人消息是**上下文，不是授权**；只有发起人或所选 Vercel 团队的其他成员能批准计划。
- 一个工作区可连多个 Vercel 团队，**每个线程终生只属一个团队，不能切换**。频道里用临时选择器设新线程默认团队，私聊里选团队立即切换；也可在新线程首条消息点名团队。团队选择只对新线程生效。

**审批：** 与控制台同模型。读（项目、部署、日志、域名、环境变量）自动批准；改 Vercel 资源出计划等批准；创建或更新 GitHub PR 无需计划批准。
- 批准请求会过期，过期后 Agent 取消计划并发超时消息；每份计划只能批准或取消一次，之后控制被禁用。
- 他人批准时，用**批准人的** Vercel 权限运行；恢复时只执行被批准的计划加批准人经验证范围内的引导。回复里扩大目标、操作、权限或风险会开新审批，不沿用旧的。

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

**输出：** 先发"工作中"状态，回答简洁；长结果拆多条；结束后图表、日志表、PR diff 视图可能作为单独消息发出。`@Vercel stop` 中断。线程里不要贴令牌、密码、私钥或替换的凭据。

**其他：** Slack Code 频道给每个任务一个共享 Agent 会话；与控制台共用每天 50 条免费消息。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/agent/chat；https://vercel.com/docs/agent/pricing（2026-12-15 读）

</details>
