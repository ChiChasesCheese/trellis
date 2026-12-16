---
id: vcl-access-plan-permission
node: agent.access
type: qa
step: 1
---
## Q
Vercel Agent 怎么保证它在生产环境里"能干活又不会失控"？"计划即权限"是什么意思？

## A
**模型的输出不可信，所以信任放在系统里：agent 默认只读，要写先提出计划，批准后才得到只限该计划的短期权限，每次调用由平台检查，不由模型决定。**

- **自己的身份：** 以 `vercel-agent` 运行，不是你。每次变更记录谁要求、谁批准、Vercel Agent 执行。它不继承你的访问权，只得到计划明确授予的，且不超过指挥它的人已有权限。
- **计划即权限：** 要回滚、改配置、清缓存，先出**计划**，请求只针对它的权限，批准后执行，计划结束回到只读。
- **四层模型：** Intent（目标）→ Work（任务）→ Access（所需 scope）→ Enforcement（凭据和 API 检查）。

| 操作 | 授权 |
|---|---|
| 读 Vercel 数据（项目、部署、域名、日志、指标、流量、环境变量） | 自动批准 |
| 读需 `read-write:*`、`use:*`、`manage:*` 才能读的数据 | 计划批准 |
| 改 Vercel 资源（配置、环境变量、告警、存储、部署） | 计划批准 |
| 创建、更新、关闭 GitHub PR | 无需计划批准（仅当用户要求修复或接受提议） |
| 沙箱里的本地工作 | 看计划 |

**计划规则：**
- 只读基线 = 每个 `read:` 开头的已注册 scope。超出基线或含外部动作（如开 PR）的计划，**整份**等批准，连其中的读任务。
- 批准只适用于列出的目标、操作、scope 和风险，不是整个会话的权限；目标或操作变了，提出替换计划，不扩展旧计划。
- 拒绝或取消，写操作不执行；计划完成或取消时权限过期。
- 计划要写确切操作和资源（"重新部署上一个成功的构建"），不能只写 scope 名。
- Activity Log 记录会话开始、权限提升请求、控制台批准：会话和批准事件写明用户，权限请求是系统事件。
- Agent 不复述密钥，只引用名字。

**每次调用三道检查：** 批准产生的短期能力（capability）、令牌 scope、团队已有权限，三者都允许才执行。检查在平台里，"不管模型做什么都成立"；模型指令只告诉它何时出计划，**不是执行依据**，超出令牌权限的操作 Vercel API 会拒绝。

```mermaid
flowchart TD
  A["用户提出目标"] --> B["Agent 只读调查"]
  B --> C{"需要写？"}
  C -- "否" --> D["直接回答"]
  C -- "是" --> E["提出计划"]
  E --> F{"用户批准？"}
  F -- "否" --> G["不执行"]
  F -- "是" --> H["颁发短期令牌"]
  H --> I["每次调用三道检查"]
  I --> J["完成后回到只读"]
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/permissions；https://vercel.com/blog/vercel-agent；https://vercel.com/blog/how-vercel-agent-accesses-production-safely（2026-12-15 读）

</details>
