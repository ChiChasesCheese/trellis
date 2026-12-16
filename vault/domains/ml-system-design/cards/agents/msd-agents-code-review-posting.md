---
id: msd-agents-code-review-posting
node: agents.code-review
type: qa
step: 5
---
## Q
**深挖 · 发布评论：行评论与总结、重跑不重复、GitHub 限流、增量评审**｜AI code review bot

面试官：「评审结果怎么发回 PR？开发者又推了一个提交，机器人重跑，怎么不把同样的评论再发一遍？你一天要发几百万条评论，GitHub 会不会限你？」

## A
**结论。** 评论要又准又不重复：一次 review 请求带全部行评论和总结；每条评论藏一个指纹，重跑先读已有评论再决定保留、跳过或新建；每个安装各自限流并按响应头退避；重跑只评审上次以来的新提交。

```mermaid
flowchart TB
  F["本次发现"] --> FP["算指纹 路径 归一化代码 类别"]
  EX["读取已有评论"] --> M{"指纹已存在"}
  FP --> M
  M -->|"是 且未解决"| K["保留 不重发"]
  M -->|"是 且已解决"| S["跳过 不再打扰"]
  M -->|"否"| N["进入新评论列表"]
  N --> P["一次发完"]
  P --> U["更新总结评论"]
```

- **发布接口。** `POST /repos/{owner}/{repo}/pulls/{n}/reviews`，字段 `commit_id`（评审时的 head sha）、`event: "COMMENT"`、`body`（总结）、`comments: [{path, line, side, body}]`。`commit_id` 必填：之后代码又变，GitHub 自动标过时，不会贴错行。
- **一次发完。** 10 条评论逐条发是 10 次创建请求，一次 review 只有一次（它在限流里只算一次内容创建，文档没明说，是我的推测，上线前实测）。内容创建的二级限流约每分钟 80、每小时 500。
- **行必须在 diff 内。** `line` 不在 hunk 内返回 422；发布前用 diff 解析校验，落不到的问题改写进总结。
- **不直接改代码。** 修复用 ` ```suggestion ` 块（一键应用）或外链，机器人不拿 Contents 写权限。
- **指纹。** 评论末尾放不可见 `<!-- bot:fp=3fa9c1 -->`，指纹 = 哈希（文件路径、被评论行的归一化文本、类别）；行号不进指纹，插几行就变了。
- **已解决状态。** REST 评论对象里没有，它是评审线程的属性：GraphQL 查 `pullRequest.reviewThreads { nodes { isResolved isOutdated comments(first:1) { nodes { databaseId } } } }`，或订阅 `pull_request_review_thread`（`resolved`、`unresolved`）记进自己的库；点赞点踩另调 reactions 接口。GraphQL 另有二级限流每分钟 2,000 点。规则：指纹在且线程未解决则保留；已解决或被点踩则不再提；新指纹才发。
- **总结评论。** 是 issue comment，存 id 用 `PATCH` 就地更新，不每次新发。
- **增量评审。** 记 `last_reviewed_sha`，用 compare 取 `last_reviewed_sha...head` 只切变动文件，上下文仍给完整文件（新改动可能破坏旧约定）；force push 使它不再是祖先时退回整个 PR，总结里说明。
- **主限流。** 安装令牌每小时至少 5,000，组织仓库或用户超 20 个时每个加 50，上限 12,500。一次评审约 8 个 REST 请求：每小时 100 次推送 = 800，够用；迁移日 600 次 = 4,800，逼近 5,000，所以按安装预算并排队。
- **二级限流。** 并发不超 100；写请求间留间隔；超限返回 403 或 429 带 `Retry-After` 或 `x-ratelimit-reset`，按它等，否则有限次指数退避；硬发可能让整个 App 被封。实现：按安装 ID 分区队列，同安装写请求串行，令牌桶放 Redis，一个客户的突发不拖累别人。

<details class="pt" markdown="1"><summary>出处</summary>

GitHub 文档：https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api（安装 5,000 起、每超 20 个仓库或用户加 50、上限 12,500，企业云组织为 15,000；并发 100；每端点每分钟 900 点；GraphQL 每分钟 2,000 点；内容创建每分钟 80、每小时 500）、https://docs.github.com/en/rest/pulls/reviews（创建 review 的 `commit_id`、`comments` 的 `path`/`line`/`side`）、https://docs.github.com/en/webhooks/webhook-events-and-payloads（`pull_request_review_thread`）、https://docs.github.com/public/fpt/schema.docs.graphql（`PullRequestReviewThread.isResolved`），均 2026-12-15 读。其余为设计选择。

</details>
