---
id: vcl-cr-say-github-bot
node: agent.code-review
type: qa
step: 6
---
## Q
面试里被问"设计 PR 审查机器人的 GitHub 一侧"，怎么答？

## A
**口述（5 点）：**
1. 最小权限的 GitHub App；接收 webhook（opened、reopened、synchronize、ready_for_review），验证签名，快速确认，异步处理。
2. 按投递 id 幂等；同一 PR 同一 head sha 只审一次；新提交到达时取消或取代进行中的审查。（可用持久工作流的 hook token 当 run 幂等键：重复启动拿到已有 run 的 id。）
3. 跳过机器人作者（Vercel 跳过 Dependabot 和 Renovate），草稿默认跳过、可配置；fork 的 PR 不暴露密钥，别在持有 App 令牌或密钥的环境里运行 fork 的代码。
4. 发行级评论或一份摘要；遵守 API 限速；只增量审查新提交。
5. 给修复链接，不往分支推代码（Vercel 的评论链接到控制台里的建议修复，由人应用或忽略）。

**追问：**
- **fork 的 PR？** 别混两件事：Actions 里 fork 触发的工作流拿不到密钥、`GITHUB_TOKEN` 只读，是 Actions 的规则；GitHub App 的 installation token（1 小时过期）拥有 App 被授予的全部权限，不因来自 fork 而缩小。风险是 fork 的 head 是攻击者的代码和文本：不在持有令牌或密钥的环境检出运行，分析放无密钥、出站受限的沙箱。
- **事件乱序或重复？** 按 head sha 和投递 id 去重，状态机记每个 PR 的审查状态。
- **撞上限速？** 读响应头剩余额度，退避排队；一次评论多条发现，批量提交一个 review。
- **为何不直接提交修复？** 要人判断是否合理；Vercel 把修复放在控制台由有角色的人应用。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://workflow-sdk.dev/docs/foundations/idempotency；https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app；https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows；https://docs.slack.dev/apis/events-api/（2026-12-15 读）

</details>
