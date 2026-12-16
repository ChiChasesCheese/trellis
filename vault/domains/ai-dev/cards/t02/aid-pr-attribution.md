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
**原则：** 历史要能回答三个问题：**谁实际写入的**（审计）、**谁要为它负责**（人）、**是谁请求的**（追溯）。一个身份回答不了三个，所以拆成三个角色，并且为每个角色定好失败时的降级。

| 角色 | 谁 | 怎么表达 |
|---|---|---|
| **提交作者**（commit author） | agent 所属的应用身份（如 GitHub App） | 提交由应用创建；经 API 创建的提交由 GitHub 签名，显示"已验证" |
| **共同作者**（co-author） | 请求它的用户 | 提交信息末尾的 trailer：`Co-authored-by: Li Xiao <li@example.com>` |
| **PR 的开启者** | 优先是用户本人，降级为应用 | 以用户身份调用创建 PR 的接口（需要用户已授权关联） |

**为什么不用用户的个人令牌直接提交：**
- 令牌是长期的、权限宽的；放进沙箱或提示里会被泄露或滥用；
- 提交者无法区分"人手写的"和"agent 写的"，审计失去依据；
- 应用身份的权限可以收窄到"只写内容和 PR"，并且由仓库管理员在安装应用时批准。

所以用**应用的短期凭据**，只在授权的操作期间有效，不让沙箱里的命令或模型接触令牌。

**降级链（每一级失败都必须有定义）：**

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

- 加共同作者失败（例如用户邮箱信息取不到）：提交**照常**发布，只是少了 trailer；不要因为署名失败而丢掉修复。
- 以用户身份开 PR 失败：退回用**应用身份**开 PR；
- 两者都失败：分支已经推送，**告诉用户分支名和对比链接**，让人手动开；绝不静默地失败。

**权限前提：** 应用安装需要对仓库的 Contents 和 Pull requests 的**写**权限；管理员没批准就会失败，错误信息要告诉用户去哪里批准，而不是返回含糊的"失败"。

**常见错法：**
- **用用户令牌推送：** 泄露风险与审计缺失。
- **署名失败就整个中止：** 修复丢了，只为一个 trailer。
- **静默失败：** 分支推上去了但没有 PR，用户以为什么都没发生。
- **在 PR 或聊天里贴令牌：** 任何情况下都不要。

**例子：** Vercel Agent 的提交由其 GitHub App 创建，用户连接 GitHub 后尝试加为共同作者；共同作者失败时仍然发布，以用户身份开 PR 失败时改用应用身份。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《GitHub Operations》的 Attribution and security 一节与《Agent Permissions》的 Writes and attribution 一节（提交身份、共同作者与降级顺序、Contents 与 Pull requests 写权限、短期仓库凭据；https://vercel.com/docs/agent/chat/github 、https://vercel.com/docs/agent/chat/permissions，2026-12-15 读）；GitHub 文档《Creating a commit with multiple authors》（`Co-authored-by` trailer；docs.github.com，2026-12-15 读）。

</details>
