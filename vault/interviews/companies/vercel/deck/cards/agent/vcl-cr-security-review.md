---
id: vcl-cr-security-review
node: agent.code-review
type: qa
step: 3
---
## Q
Vercel Security Review 和 Code Review 有什么不同？它审什么、怎么避免重复报告、怎么修？

## A
**触发点不同：** Code Review 在 PR 上；Security Review 由 GitHub push 事件触发，所以也覆盖**直接推送和强制推送**到生产分支。仓库不需要有 Vercel 项目；同一次 push 涉及的每个项目一起审。Monorepo 里项目审查限定在项目根目录。

**只审改动：** 每次审查把这次 push 和一个基准比较，只覆盖变化的部分：
- 部署审查：基准是该分支的上一次部署（找不到时用 GitHub API）；
- 没有部署的 PR：用分支和 PR；
- 仓库审查：基准是该分支上一次审查，找不到时用被推送提交的父提交；
- 没有基准（比如项目第一次审查）则读完整源码。
因为只扫 diff，它能在**几秒内**完成，可以在每个预览和生产部署上跑。已有代码用单独的 Deep Scan 审一次。

**怎么查：** agent 读 diff 和周边代码，**追踪改动后的代码如何被触达，检查已有的保护，并在报告之前对每个发现再检查一次**。这是它能找到"缺少授权检查"这类逻辑漏洞的原因，模式匹配的扫描器找不到。团队策略可以用自然语言写，作用于项目或整个团队，例如"任何返回客户数据的端点要检查请求者是否拥有它"；CLI：`vercel security policy`。

**怎么不重复：** 每个新发现先和已经报告过的比对；每个发现关联到它第一次出现的部署，之后一直跟踪；当有漏洞的改动从 PR 合并到生产分支，发现在生产里也被标记；后续审查不再检测到时，标记为"no longer detected"，GitHub 评论关闭。

**输出：** 控制台的 Vulnerabilities 视图；私有和内部仓库里还加一个 GitHub check，并在有开放 PR 的提交上发评论；也能经 CLI 取（`vercel security vulnerabilities`），可以复制成 Markdown 或 JSON 交给你自己的 agent；每个新发现产生一条审计日志事件，Enterprise 可送 SIEM。

**修复：** 点 **Fix with Vercel Agent**：agent 先确认漏洞仍然存在，然后做**最小的修改**并更新测试（需要开启 Chat）。官方例子：发票下载端点按 id 查找却没限定组织，修复是查询里加 `organizationId`。

**成本：** 每次 push 一次计费审查，开了"所有仓库"就包括 GitHub App 能访问的每个仓库；成本随 push 频率和改动量变化。

**官方说的下一步：** 支持从 Vercel CLI 和 v0 的部署、不部署在 Vercel 的仓库，以及能直接在 PR 里应用的建议修复。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/vercel-security-review；https://vercel.com/docs/agent/security-review；https://vercel.com/docs/agent/pricing（2026-12-15 读）

</details>
