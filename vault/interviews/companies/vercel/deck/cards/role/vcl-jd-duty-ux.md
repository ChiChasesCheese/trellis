---
id: vcl-jd-duty-ux
node: role.jd
type: qa
step: 5
---
## Q
职责第四条"Ship polished experiences in Slack, the dashboard, and the CLI without waiting for a designer"：这三个界面各有哪些已公开的交互设计？

## A
**原文：** "Ship polished experiences in Slack, the dashboard, and the CLI without waiting for a designer to hand you a mockup"

**已公开的交互细节（可以直接拿来讲产品感）：**
- **控制台：** 点右上角 Agent 开始私有会话，带项目和页面上下文；可以回看会话历史、附加文件、在控制台里批准计划。调查在告警页**实时流式**显示，旁边有 Investigate Again；Code Review 的评论带链接，点开是控制台里的建议修复，有 Owner、Member、Developer 才能应用或忽略。
- **Slack：** 先发"工作中"状态，回答简短，长结果拆成多条；图表、日志表、PR diff 作为单独的消息；批准卡片只能决定一次，过期会发超时消息；`@Vercel stop` 中断。
- **CLI：** `vercel logs`、`vercel metrics`、`vercel docs`、`vercel agent-runs`、`vercel security`；`vercel flags cleanup <flag> --vercel-agent` 直接触发 Flag cleanup。

**产品判断的几个点（面试里常被追问）：**
- **审批界面写什么：** Vercel 的计划写出"拟做的任务和需要的权限"；他们自己说"重新部署上一个成功的构建"比只写 scope 名更能让用户判断。
- **审批疲劳：** 读自动通过，只有写才要审批；PR 不要计划批准。
- **消息配额：** 每人每天 50 条免费消息，只提出计划的那条也算一条，会影响"agent 多问几句"的设计。
- **状态可见：** 长调查给只读计划让人看进度；调查结果流式给出，而不是转圈后一次性出现。
- **失败体验：** Slack 里缺 scope、令牌被撤销要分别提示；GitHub 操作的错误码对应具体的修复步骤。

**怎么准备：** 选一个界面（比如 Slack），自己写出它的状态机（未登录、等待批准、运行中、被停止、失败）和每个状态用户看到什么；这比泛泛说"我重视体验"更有力。公开资料里没有 Vercel Agent 界面设计的专门写作。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/docs/agent/investigation；https://vercel.com/docs/agent/pricing（2026-12-15 读）

</details>
