---
id: vcl-cr-mechanism
node: agent.code-review
type: qa
step: 1
---
## Q
Vercel Agent Code Review 什么时候触发、怎么审、结果长什么样？公开资料没说什么？

## A
**PR 打开、重开或有新提交时自动审：读 diff 和周边代码，在沙箱里跑测试和类型检查，结果是 GitHub 评论加控制台里的建议修复链接，修复不会自动提交，由人应用或忽略。**

**开启：** 团队设置 → Agent → Code Reviews 打开"Review PRs and build failures automatically"；范围"所有仓库"（默认）或"指定仓库"；"跳过草稿 PR"（默认）或"审查草稿 PR"。

**触发：** 打开或重开 PR；往已打开的 PR 推提交；草稿 PR 标成 ready（草稿审查关闭时）；开了草稿审查则草稿的打开和推送也审。**跳过 Dependabot 和 Renovate 作者的 PR。**

**怎么审：** 从 diff 出发读相关周边代码，涵盖源码、测试、配置、文档；在沙箱里跑有针对性的测试和类型检查，调查问题并验证建议修复。首发文章还说它参考 lint 和测试结果，并在 Vercel Sandbox 做模拟构建（"每条建议都在上下文中验证并在沙箱里测试"）。

**结果：** GitHub review comment 带指向控制台**建议修复**的链接，**不自动提交到 PR**。控制台看建议要有权访问团队全部项目的角色；应用或忽略要 Owner、Member 或 Developer。

```mermaid
flowchart TD
  A["PR 事件"] --> B{"作者是机器人？"}
  B -- "是" --> X["跳过"]
  B -- "否" --> C{"草稿且未开草稿审查？"}
  C -- "是" --> X
  C -- "否" --> D["读 diff 和周边代码"]
  D --> E["沙箱跑测试与类型检查"]
  E --> F["GitHub 评论加修复链接"]
```

**官方承认的限制：** 会漏问题，也可能给出不正确的修改；应用前要检查、合并前要测试；补充而非替代人工审查和测试。费用随改动复杂度和分析的代码量变化。

**没公开：** 模型、agent 对话轮数、发现的排序和去重、误报率、审查延迟。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://vercel.com/blog/introducing-vercel-agent（2026-12-15 读）

</details>
