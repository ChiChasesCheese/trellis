---
id: vcl-agent-say-slack
node: agent.product
type: qa
step: 7
---
## Q
面试里被问"把 agent 接进 Slack，约束和设计是什么"，怎么答？

## A
**口述顺序：**
1. 通过 HTTP 接收事件，先验证请求签名（签名校验要同时检查 `X-Slack-Request-Timestamp`，和本地时间相差超过 5 分钟就当重放拒绝），在 Slack 的确认窗口内回应（Events API 要求 3 秒内返回 HTTP 2xx，否则算投递失败，之后用指数退避重试 3 次，重试头里带原因如 `http_timeout`），把真正的工作异步化（持久 workflow 里做），同时发一个"工作中"状态。
2. 线程是上下文的单位，也是团队范围的单位。Vercel：每个线程只属于一个团队，不能中途切换；线程里多人的消息是上下文，不是授权。
3. 身份：用 OAuth 把 Slack 用户和产品用户关联（Sign in with Vercel），请求在登录完成后自动继续；审批只能由发起者或所选团队的成员做；批准的工作按批准人的权限运行；计划会过期。
4. 格式：简洁；长结果拆多条；图表、表格、diff 作为单独消息；外部共享频道里不响应；编辑已有消息加提及不触发。
5. 中断：`@Vercel stop`；还要有登出命令；用 Slack API 的限速要求做退避。

**追问与一句话回答：**
- **Slack 重发事件怎么办？** 用事件 id 去重，处理要幂等。
- **用户在线程里改了目标？** 扩大目标、操作、权限或风险的回复开新审批，不沿用旧计划。
- **怎么防别人冒充批准？** 点击回调要验证 Slack 用户对应的产品用户，并检查他对计划里每项操作有权限。
- **公开资料没说的：** Vercel 具体怎么验证签名、怎么做异步，我讲的是通用做法。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/slack；https://docs.slack.dev/apis/events-api/；https://docs.slack.dev/authentication/verifying-requests-from-slack/（2026-12-15 读）

</details>
