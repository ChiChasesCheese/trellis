---
id: vcl-jd-duty-ux
node: role.jd
type: qa
step: 5
---
## Q
职责第四条"Ship polished experiences in Slack, the dashboard, and the CLI without waiting for a designer"：这三个界面各有哪些已公开的交互设计？

## A
**控制台流式显示、Slack 状态消息加一次性审批卡、CLI 命令直接触发；难点在审批怎么写、怎么不让人疲劳。**

原文："Ship polished experiences in Slack, the dashboard, and the CLI without waiting for a designer to hand you a mockup"

**已公开的交互细节：**
- **控制台：** 右上角 Agent 开私有会话，带项目和页面上下文；可回看历史、附加文件、在控制台批准计划。调查在告警页**实时流式**显示，旁边有 Investigate Again；Code Review 评论带链接，点开是控制台里的建议修复，Owner、Member、Developer 才能应用或忽略。
- **Slack：** 先发"工作中"状态，回答简短，长结果拆多条；图表、日志表、PR diff 单独成消息；批准卡只能决定一次，过期发超时消息；`@Vercel stop` 中断。
- **CLI：** `vercel logs`、`vercel metrics`、`vercel docs`、`vercel agent-runs`、`vercel security`；`vercel flags cleanup <flag> --vercel-agent` 直接触发 Flag cleanup。

**产品判断（面试常追问）：**
- **审批写什么：** 计划写"拟做的任务和需要的权限"；Vercel 自己说"重新部署上一个成功的构建"比只写 scope 名更能让用户判断。
- **审批疲劳：** 读自动通过，只有写才审批；PR 不要计划批准。
- **消息配额：** 每人每天 50 条免费，只提计划的那条也算一条，影响"agent 多问几句"的设计。
- **状态可见：** 长调查给只读计划看进度，结果流式给出。
- **失败体验：** Slack 缺 scope、令牌被撤销要分别提示；GitHub 操作的错误码对应具体修复步骤。

**准备：** 选一个界面（如 Slack），写出状态机（未登录、等待批准、运行中、被停止、失败）和每个状态用户看到什么。公开资料没有 Vercel Agent 界面设计的专门写作。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/docs/agent/investigation；https://vercel.com/docs/agent/pricing（2026-12-15 读）

</details>
