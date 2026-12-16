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
**一句话。** 一次 review 请求带上全部行评论和总结（一个通知，一次内容创建）；每条评论里藏一个指纹标记，重跑时先读已有评论，按指纹决定"保留、更新、新建"；每个安装（客户的一次 App 安装）各自一个限流令牌桶，遇到限流按响应头退避；重跑只评审上次评审以来的新提交。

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

**发布。**
- **接口：** `POST /repos/{owner}/{repo}/pulls/{n}/reviews`，字段 `commit_id`（评审的 head sha）、`event: "COMMENT"`、`body`（总结）、`comments: [{path, line, side, body}]`。`commit_id` 必须填评审时的 head sha：评论之后代码又变了，GitHub 会自动把它标成过时，而不是贴错行。
- **一次发完而不是逐条发：** 10 条评论逐条创建是 10 次创建请求，一次 review 只有一次请求（"一次 review 在限流里只算一次内容创建"这一点文档没有明说，是我的推测，上线前实测）。GitHub 的二级限流对内容创建请求的总量约为每分钟 80 个、每小时 500 个，所以合并成一次请求是在省这部分额度。
- **行必须在 diff 里：** 评论的 `line` 不在这次 diff 的 hunk 内会返回 422。对策：发布前用 diff 解析校验行号，落不到 diff 里的问题改写进总结。
- **不直接改代码：** 修复建议用 GitHub 的 ` ```suggestion ` 代码块（评论里一键应用）或指向外部页面的链接，机器人不拿 Contents 写权限，人决定是否应用。

**重跑不重复。**
1. 每条评论末尾放不可见标记 `<!-- bot:fp=3fa9c1 -->`，指纹 = 哈希（文件路径、被评论代码行的归一化文本、问题类别）。行号不进指纹，因为插入几行代码行号就变了。
2. 重跑前 `GET /pulls/{n}/comments` 取全部评论，只看带标记的，得到已发出的指纹。**"已解决"不在 REST 的评论对象里**，它是评审线程（review thread）的属性：用 GraphQL 查 `pullRequest.reviewThreads { nodes { isResolved isOutdated comments(first:1) { nodes { databaseId } } } }`（GitHub 的 GraphQL 模式里 `PullRequestReviewThread` 有 `isResolved`、`isOutdated` 字段，也有 `resolveReviewThread` 变更），或订阅 `pull_request_review_thread` 事件（动作 `resolved`、`unresolved`）把状态记进自己的库。点赞点踩要另调评论的 reactions 接口。GraphQL 另有自己的二级限流（每分钟 2,000 点）。指纹已有且线程未解决：保留，不发；线程已解决或被点踩：以后不再提；新指纹：进入本次发布。
3. 总结是一条普通评论（issue comment），保存它的 id，用 `PATCH` 就地更新，而不是每次新发一条。

**增量评审。** 记录 `last_reviewed_sha`。推送新提交后用 compare 接口取 `last_reviewed_sha...head` 的 diff，只对其中变动的文件做切片；上下文仍给完整文件，因为新改动可能破坏旧代码里的约定。force push 让 `last_reviewed_sha` 不再是祖先时退回整个 PR 的评审，并在总结里说明。

**限流（以 GitHub 的公开规则为例）。**
- **主限流：** 安装令牌每小时至少 5,000 次请求，组织仓库或用户多于 20 时每个再加 50 次，上限 12,500。代码在本地镜像里读，一次评审只约 8 个 REST 请求：每小时 100 次推送约 100 × 8 = 800，够用；迁移日一小时 600 次推送就是 600 × 8 = 4,800，逼近 5,000，所以要按安装预算并排队。
- **二级限流：** 并发请求不超过 100；写请求之间留间隔；超限返回 403 或 429 并带 `Retry-After` 或 `x-ratelimit-reset`，按它等，等不到就指数退避、重试次数有限。继续硬发可能让整个 App 被封。
- **实现：** 按安装 ID 分区的队列，同一安装的写请求串行化，令牌桶放 Redis；一个客户的突发不拖慢别的客户。

<details class="pt" markdown="1"><summary>出处</summary>

GitHub 文档：https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api（安装 5,000 起、每超 20 个仓库或用户加 50、上限 12,500，企业云组织为 15,000；并发 100；每端点每分钟 900 点；GraphQL 每分钟 2,000 点；内容创建每分钟 80、每小时 500）、https://docs.github.com/en/rest/pulls/reviews（创建 review 的 `commit_id`、`comments` 的 `path`/`line`/`side`）、https://docs.github.com/en/webhooks/webhook-events-and-payloads（`pull_request_review_thread`）、https://docs.github.com/public/fpt/schema.docs.graphql（`PullRequestReviewThread.isResolved`），均 2026-12-15 读。其余为设计选择。

</details>
