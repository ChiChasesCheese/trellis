---
id: vcl-agent-github-pr-writes
node: agent.product
type: qa
step: 4
---
## Q
Vercel Agent 在 GitHub 上能做什么、不能做什么？什么时候可以不经计划批准就开 PR，署名怎么处理？

## A
**读：** 克隆指定分支或标签（默认浅克隆，需要历史或 blame 时才要求完整历史）、列 PR、读 PR 元数据和变更文件、评审和评论、CI 检查结果（可存下检查任务的日志）、在沙箱里搜索和查看源码。克隆对 GitHub 而言是只读的。**不用 `git push`、`gh` 或复制过来的 GitHub 凭据**。

**权限的依据：** 不看你自己在 GitHub 上的角色，而看"仓库有没有关联到所选团队里一个可访问的 Vercel 项目"加上 Vercel GitHub App 是否装在该仓库所有者上并授权。你的 GitHub 账号能看到的仓库，Agent 不一定能用。唯一例外：公开仓库可以不装 App 克隆。

**写：** 创建或更新 PR **不需要计划批准**。Vercel 的文档只写了规则，没有写理由；我的理解（不是 Vercel 的说法）是 PR 可审查、可撤回，不会直接改生产资源。但是：
- 设计上**只有你要求修复或要求开 PR，或者接受它提出的建议时**才创建或更新 PR；评审、诊断、解释代码的请求不应开 PR。
- 新分支，PR 默认指向所关联 Vercel 项目的生产分支，除非你指定别的基础分支；多个项目共用一个仓库、你只点名仓库时，用第一个找到的项目的生产分支，在意时要点名项目或分支。
- 可以按要求开草稿 PR；更新只限 head 分支在同一仓库的 PR，**不能更新来自 fork 的 PR**；更新能改标题、描述、关闭 PR 或发布本地分支，也能把分支原有提交压成基于最新基础分支的一个提交，head 提交不一致时失败。
- 需要 GitHub App 有 Contents 和 Pull requests 的写权限，缺了要账号所有者在安装设置里批准。
- Chat 的 PR 操作文档里没有列出合并这个操作。"从不合并、也不归档"是 Flag cleanup 明确写出的承诺：它只开删除 flag 的 PR。

**署名：** 提交由 Vercel Agent GitHub App 创建，GitHub 签名。如果你把 GitHub 连成了 Vercel 登录连接，Agent 会尝试把你加为 co-author、并以你的身份开 PR；加 co-author 失败就照常发布提交、不加；以你的身份开 PR 失败，改用 App 开；再失败，已发布的分支可能留下、没有 PR。

```mermaid
flowchart TD
  A["要开 PR"] --> B{"co-author 成功？"}
  B -- "否" --> C["不加 co-author"]
  B -- "是" --> D["提交带你的署名"]
  C --> E{"能以你的身份开 PR？"}
  D --> E
  E -- "否" --> F["用 App 开 PR"]
  E -- "是" --> G["以你开 PR"]
  F --> H{"成功？"}
  H -- "否" --> I["分支留下，无 PR"]
```

**常见失败码：** `repo_not_allowed`（仓库不在团队或项目范围）、`project_ambiguous`（多个项目匹配，要明确指定）、`dirty_worktree`、`branch_exists` 与 `pull_request_exists`（应更新已有的）、`merge_conflict`（要在新请求里解决）、`change_too_large`（拆成更小的 PR）、`non_fast_forward`（远程分支变了）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/github；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/docs/agent（2026-12-15 读）

</details>
