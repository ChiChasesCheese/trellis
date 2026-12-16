---
id: vcl-inv-example-gaps
node: agent.investigations
type: qa
step: 3
---
## Q
一次"从告警到止血"的 Vercel Agent 调查是怎么走完的？这个例子里哪些是产品事实，哪些是营销说法？

## A
**有文档的是机制：调查只读、回滚是写、要计划和批准；"不到三分钟"只是文章里的叙述，不是测得的基准。**

**Vercel 的例子：** 晚上 11 点坏部署上线，结账端点开始 500。值班工程师登录时，Agent 已追到四分钟前的部署并建议回滚；批准后回滚到上一个生产部署，并开始写修复 PR。文章称"从告警到止血不到三分钟"。

```mermaid
sequenceDiagram
  participant O as 告警
  participant A as Agent
  participant E as 工程师
  participant P as 生产
  O->>A: 触发调查
  A->>A: 只读：日志 指标 部署
  A->>E: 计划：回滚到上一版
  E->>A: 批准
  A->>P: 回滚
  A->>E: 开始写修复 PR
```

**有文档的机制：**
- 先在只读基线下调查（读自动批准，长调查有一份只读计划看进度）。
- 回滚是**写**：出计划并等批准，批准后得到只覆盖该任务的短期令牌，完成后回只读。
- 文章给回滚的理由：每次部署都保留，坏的一个"只差一次回滚"。
- 修复 PR 不需计划批准，但只在用户要求修复或接受提议时才开。

**要分清的：** 没有样本量、没有失败案例；调查是否总能把根因归到"最近一次部署"，公开资料没说，真实根因可能是数据、配置、第三方依赖。我的推理（文章没写）：回滚的是旧部署，之后改的配置可能不在其中，外部数据库可能已变，所以"回滚后恢复了"要用指标验证。

**面试里：** 用它说明"读写分开、处置过审批"，再指出它没回答的：怎么判断回滚能解决、怎么验证恢复、调查错了怎么办。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/vercel-agent；https://vercel.com/blog/how-vercel-agent-accesses-production-safely（2026-12-15 读）

</details>
