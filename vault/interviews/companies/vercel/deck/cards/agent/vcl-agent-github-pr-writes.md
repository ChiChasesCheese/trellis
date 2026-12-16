---
id: vcl-agent-github-pr-writes
node: agent.product
type: qa
step: 4
---
## Q
Vercel Agent 在 GitHub 上能做什么、不能做什么？什么时候可以不经计划批准就开 PR，署名怎么处理？

## A
**读不受限，写只有 PR：创建或更新 PR 不需计划批准，且只在你要求修复、要求开 PR 或接受它的建议时才做；不合并，不用 `git push`、`gh` 或复制来的凭据。**

**读：** 克隆指定分支或标签（默认浅克隆，需历史或 blame 才要完整历史）、列 PR、读元数据和变更文件、评审评论、CI 检查结果（可存检查日志）、沙箱里搜索和查看源码。克隆对 GitHub 只读。

**权限的依据：** 不看你的 GitHub 角色，而看"仓库是否关联到所选团队里一个可访问的 Vercel 项目"加 Vercel GitHub App 是否装在该仓库所有者上并授权。你能看到的仓库 Agent 不一定能用；例外：公开仓库无需 App 即可克隆。

**写：**
- 文档只写了规则没写理由；我的理解（非 Vercel 的说法）是 PR 可审查、可撤回，不直接改生产资源。评审、诊断、解释代码的请求不应开 PR。
- 新分支，PR 默认指向关联项目的生产分支，除非指定基础分支；多个项目共用仓库而你只点名仓库时，用第一个找到的项目，在意就点名项目或分支。
- 可按要求开草稿 PR；更新只限 head 分支在同一仓库的 PR，**不能更新 fork 的 PR**；更新可改标题、描述、关闭 PR、发布本地分支，或把分支原有提交压成基于最新基础分支的一个提交（head 提交不一致则失败）。
- 需 GitHub App 有 Contents 和 Pull requests 写权限，缺了要账号所有者批准。
- Chat 的 PR 操作文档未列合并。"从不合并、也不归档"是 Flag cleanup 明写的承诺，它只开删除 flag 的 PR。

**署名：** 提交由 Vercel Agent GitHub App 创建，GitHub 签名。若你把 GitHub 连成 Vercel 登录连接，Agent 尝试加你为 co-author 并以你的身份开 PR；加 co-author 失败照常发提交不加；以你开 PR 失败改用 App；再失败，已发布的分支可能留下而没有 PR。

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

**失败码：** `repo_not_allowed`（仓库不在团队或项目范围）、`project_ambiguous`（多项目匹配，要指定）、`dirty_worktree`、`branch_exists` 与 `pull_request_exists`（应更新已有的）、`merge_conflict`（新请求里解决）、`change_too_large`（拆小）、`non_fast_forward`（远程分支变了）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/github；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/docs/agent（2026-12-15 读）

</details>
