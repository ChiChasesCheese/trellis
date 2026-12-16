---
id: vcl-cr-say-open-pr
node: agent.code-review
type: qa
step: 9
---
## Q
面试里被问"agent 应该怎样替用户开 PR"，怎么答？

## A
**口述顺序：**
1. 开新分支，做最小的改动，跑检查，写清楚的描述：证据和失败的信号。
2. 不替用户合并或归档（Vercel 的 Flag cleanup 只开删 flag 的 PR，从不合并）；只在用户要求，或接受了 agent 的提议时才开 PR；评审、诊断、解释的请求不开。
3. 署名：提交经 GitHub App 创建并由 GitHub 签名，在允许时把用户加为 co-author；co-author 或"以用户身份开 PR"失败时优雅降级，最后可能只剩已发布的分支。
4. 小而可回退的提交；PR 指向正确的基础分支（Vercel 默认指向关联项目的生产分支，要注意多项目共用一个仓库的歧义）。
5. 不能更新来自 fork 的 PR；写权限靠 GitHub App 的 Contents 和 Pull requests 授权。

**追问与一句话回答：**
- **为什么 PR 不需要计划批准？** Vercel 没有写明理由；我的推理是它可审查、可撤回，风险低于直接改生产资源。
- **同一个分支已经有 PR 怎么办？** 更新它，不新建（`branch_exists`、`pull_request_exists`）。
- **改动太大怎么办？** 拆成更小的 PR（`change_too_large`）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/github；https://vercel.com/docs/agent（2026-12-15 读）

</details>
