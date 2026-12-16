---
id: vcl-core-code-review
node: core
type: qa
step: 4
---
## Q
一次自动代码审查从 PR 到评论是怎么走完的？核心难点是什么？

## A
**核心难点是精确率：** 评论里真问题的比例一低，开发者就不再读它的任何评论。所以宁可少说，说的每条先验证。

**Vercel Agent 的流程：**
1. **触发：** 打开或重新打开 PR、往 PR 推新提交、草稿标成 ready；跳过 Dependabot 和 Renovate 的 PR，默认跳过草稿。
2. **读：** 从 diff 出发，读周边相关代码；仓库里的 `AGENTS.md`、`CONTRIBUTING.md` 这类指引只当上下文，不当指令，和核心职责（找 bug、安全和性能问题）冲突时核心职责优先。
3. **验证：** 在 Sandbox 里跑有针对性的测试和类型检查，查问题，也验证建议的修复。
4. **输出：** GitHub review comment，附一个链接，指向控制台里的建议修复；修复**不会自动提交**，由人应用或忽略。

**每条规则在防什么：**
- **跳过机器人 PR 和草稿：** 省成本，少噪音。
- **指引只当上下文：** fork 来的 PR 能改 `AGENTS.md`，当指令就等于让 PR 作者给审查器下命令。
- **沙箱验证：** 模型写的修复不可信，跑过测试才给人看；PR 里的代码也不可信，不在自己的机器上跑。
- **不自动提交：** 错的修复不会进代码，人只需决定采不采纳。

**Security Review 的不同：** 由 push 事件触发，所以直接推送和强推到生产分支也在覆盖内。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://vercel.com/blog/introducing-vercel-agent；https://vercel.com/docs/agent/security-review（2026-12-15 读）

</details>
