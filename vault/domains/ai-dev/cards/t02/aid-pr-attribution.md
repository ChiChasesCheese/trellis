---
id: aid-pr-attribution
node: t02.small-commits
type: qa
step: 4
tags: [实践]
---
## Q
**agent 提交的归属：谁是作者，谁是共同作者，谁开的 PR，以及失败时怎么降级**｜实践 · 必会

agent 替小李推了一个分支并开了 PR。git 历史里这个提交该记在谁名下？如果"以小李的身份开 PR"失败了呢？

## A
**结论。** 历史要回答三个问题：谁实际写入（审计）、谁负责（人）、谁请求的（追溯）。一个身份答不了三个，所以拆三个角色，每个角色定好失败时的降级。

| 角色 | 谁 | 怎么表达 |
|---|---|---|
| **提交作者** | agent 所属的应用身份（如 GitHub App） | 提交由应用创建；经 API 创建的提交由 GitHub 签名，显示"已验证" |
| **共同作者** | 请求它的用户 | 提交信息末尾 trailer：`Co-authored-by: Li Xiao <li@example.com>` |
| **PR 开启者** | 优先用户本人，降级为应用 | 以用户身份调创建 PR 接口（需用户已授权关联） |

- **为什么不用用户个人令牌提交。** 令牌长期、权限宽，放进沙箱或提示会泄露或被滥用；分不出人写的和 agent 写的，审计失去依据。应用身份的权限可收窄到"只写内容和 PR"，由管理员安装时批准；用应用的短期凭据，只在授权操作期间有效，沙箱里的命令和模型碰不到令牌。

```mermaid
flowchart TD
  A["提交 由应用创建"] --> B{"加共同作者<br/>成功"}
  B -->|"否"| C["照样提交<br/>不带共同作者"]
  B -->|"是"| D["推送分支"]
  C --> D
  D --> E{"以用户身份<br/>开 PR"}
  E -->|"是"| G["完成"]
  E -->|"否"| F{"以应用身份<br/>开 PR"}
  F -->|"是"| G
  F -->|"否"| H["分支留着<br/>告诉用户链接"]
```

- **降级链。** 加共同作者失败（如取不到用户邮箱）：提交照常发布只少 trailer，不因署名丢掉修复。以用户身份开 PR 失败：退回应用身份。两者都失败：分支已推送，告诉用户分支名和对比链接让人手动开，绝不静默失败。
- **权限前提。** 应用需要 Contents 和 Pull requests 的写权限；管理员没批准就失败，错误信息要说去哪里批准，不是含糊的"失败"。
- **常见错法。** 用用户令牌推送；署名失败就整个中止；分支推上去却没 PR 且不告知；在 PR 或聊天里贴令牌。
- **例子。** Vercel Agent 的提交由其 GitHub App 创建，用户连接 GitHub 后尝试加为共同作者；共同作者失败仍发布，以用户身份开 PR 失败改用应用身份。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《GitHub Operations》的 Attribution and security 一节与《Agent Permissions》的 Writes and attribution 一节（提交身份、共同作者与降级顺序、Contents 与 Pull requests 写权限、短期仓库凭据；https://vercel.com/docs/agent/chat/github 、https://vercel.com/docs/agent/chat/permissions，2026-12-15 读）；GitHub 文档《Creating a commit with multiple authors》（`Co-authored-by` trailer；docs.github.com，2026-12-15 读）。

</details>
