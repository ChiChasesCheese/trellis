---
id: vcl-cr-security-review
node: agent.code-review
type: qa
step: 3
---
## Q
Vercel Security Review 和 Code Review 有什么不同？它审什么、怎么避免重复报告、怎么修？

## A
**Security Review 由 GitHub push 事件触发，只审这次 push 的改动，几秒完成，所以能在每个预览和生产部署上跑，也覆盖直接推送和强制推送到生产分支。**

- **范围：** Code Review 在 PR 上；Security Review 仓库不必有 Vercel 项目，同一 push 涉及的每个项目一起审，monorepo 限定在项目根目录。
- **基准（只扫 diff）：** 部署审查比该分支上一次部署（找不到用 GitHub API）；无部署的 PR 用分支和 PR；仓库审查比上一次审查，找不到用被推送提交的父提交；没基准（项目首次）读完整源码。已有代码用单独的 Deep Scan。
- **怎么查：** agent 读 diff 和周边代码，**追踪改动代码如何被触达、检查已有保护，每个发现报告前再查一次**。因此能找到"缺少授权检查"这类模式匹配扫描器找不到的逻辑漏洞。团队策略可用自然语言写，作用于项目或整个团队，如"任何返回客户数据的端点要检查请求者是否拥有它"；CLI：`vercel security policy`。

**不重复：** 新发现先与已报告的比对；每个发现关联它首次出现的部署并持续跟踪；有漏洞的改动合并到生产分支时，生产里也标记；后续审查不再检测到则标 "no longer detected"，GitHub 评论关闭。

**输出：** 控制台 Vulnerabilities 视图；私有和内部仓库加 GitHub check，并在有开放 PR 的提交上评论；CLI `vercel security vulnerabilities` 可复制成 Markdown 或 JSON 交给自己的 agent；每个新发现一条审计日志事件，Enterprise 可送 SIEM。

**修复：** **Fix with Vercel Agent**（需开 Chat）先确认漏洞仍在，再做**最小修改**并更新测试。例：发票下载端点按 id 查却没限定组织，修复是查询里加 `organizationId`。

**成本：** 每次 push 一次计费审查，开"所有仓库"则含 GitHub App 能访问的每个仓库，随 push 频率和改动量变化。

**官方下一步：** 支持 Vercel CLI 和 v0 的部署、不部署在 Vercel 的仓库、能在 PR 里直接应用的建议修复。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/vercel-security-review；https://vercel.com/docs/agent/security-review；https://vercel.com/docs/agent/pricing（2026-12-15 读）

</details>
