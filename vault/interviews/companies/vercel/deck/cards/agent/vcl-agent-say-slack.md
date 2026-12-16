---
id: vcl-agent-say-slack
node: agent.product
type: qa
step: 7
---
## Q
面试里被问"把 agent 接进 Slack，约束和设计是什么"，怎么答？

## A
**口述（5 点）：**
1. **收事件：** HTTP 接收，先验签（同时查 `X-Slack-Request-Timestamp`，与本地时间差超 5 分钟当重放拒绝）；Events API 要求 3 秒内返回 2xx，否则算失败并指数退避重试 3 次（重试头带原因如 `http_timeout`）。所以先确认、真正的工作异步化（持久 workflow），同时发"工作中"状态。
2. **线程是上下文和团队范围的单位：** Vercel 每线程只属一个团队、不能中途切换；多人消息是上下文不是授权。
3. **身份：** OAuth 关联 Slack 用户和产品用户（Sign in with Vercel），登录后请求自动继续；审批只能由发起者或所选团队成员做；批准的工作按批准人权限运行；计划会过期。
4. **格式：** 简洁；长结果拆多条；图表、表格、diff 作单独消息；外部共享频道不响应；编辑旧消息加提及不触发。
5. **中断与登出：** `@Vercel stop`、登出命令；遵守 Slack API 限速并退避。

**追问：**
- **Slack 重发事件？** 用事件 id 去重，处理幂等。
- **用户在线程里改目标？** 扩大目标、操作、权限或风险的回复开新审批，不沿用旧计划。
- **防冒充批准？** 点击回调验证 Slack 用户对应的产品用户，并检查其对计划每项操作有权限。
- **公开资料没说：** Vercel 具体怎么验签、怎么异步，我讲的是通用做法。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/slack；https://docs.slack.dev/apis/events-api/；https://docs.slack.dev/authentication/verifying-requests-from-slack/（2026-12-15 读）

</details>
