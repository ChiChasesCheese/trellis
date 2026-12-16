---
id: vcl-cr-say-open-pr
node: agent.code-review
type: qa
step: 9
---
## Q
面试里被问"agent 应该怎样替用户开 PR"，怎么答？

## A
**只在用户要求或接受提议后开，改动最小、带证据，不替用户合并。**
1. 开新分支，做最小改动，跑检查，描述写证据和失败信号。
2. 不合并也不归档（Vercel 的 Flag cleanup 只开删 flag 的 PR，从不合并）；评审、诊断、解释类请求不开 PR。
3. 署名：提交经 GitHub App 创建并由 GitHub 签名，允许时把用户加为 co-author；co-author 或"以用户身份开 PR"失败则优雅降级，最后可能只剩已发布的分支。
4. 小而可回退的提交；PR 指向正确基础分支（Vercel 默认指向关联项目的生产分支，多项目共用仓库要注意歧义）。
5. 不能更新 fork 的 PR；写权限靠 GitHub App 的 Contents 和 Pull requests 授权。

**追问：**
- **为何 PR 无需计划批准？** Vercel 没写理由；我的推理是可审查、可撤回，风险低于直接改生产资源。
- **该分支已有 PR？** 更新它不新建（`branch_exists`、`pull_request_exists`）。
- **改动太大？** 拆成更小的 PR（`change_too_large`）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/github；https://vercel.com/docs/agent（2026-12-15 读）

</details>
