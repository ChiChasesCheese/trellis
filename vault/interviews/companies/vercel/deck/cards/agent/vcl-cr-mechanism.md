---
id: vcl-cr-mechanism
node: agent.code-review
type: qa
step: 1
---
## Q
Vercel Agent Code Review 什么时候触发、怎么审、结果长什么样？公开资料没说什么？

## A
**开启：** 团队设置 → Agent → Code Reviews 里打开"Review PRs and build failures automatically"；选择审查"所有仓库"（默认）或"指定仓库"（整个连接的 GitHub 账号或单个仓库）；选择"跳过草稿 PR"（默认）或"审查草稿 PR"。

**触发：**
- 打开或重新打开 PR；
- 往已打开的 PR 推送提交；
- 草稿 PR 被标成 ready（当草稿审查被关闭时）。
- 开了草稿审查，则打开草稿或往草稿推送也会审。
- **跳过 Dependabot 和 Renovate 作者的 PR。**

**怎么审：** 从 PR diff 出发，读相关的周边代码来理解改动；可以涵盖源码、测试、配置和文档；能在沙箱里跑有针对性的测试和类型检查，用来调查问题和验证建议的修复。首发文章还说它会参考 lint 和测试结果，并在 Vercel Sandbox 里做模拟构建来验证建议（"每条建议都在上下文中验证并在沙箱里测试"）。

**结果：** GitHub 的 review comment，评论里带一个链接，指向 Vercel 控制台里的**建议修复**；修复**不会自动提交到 PR**，由人审阅后应用或忽略。控制台里：看建议需要有权访问团队全部项目的角色；应用或忽略要求 Owner、Member 或 Developer。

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

**已说明的限制：** 会漏掉问题，也可能给出不正确的修改；要求使用者在应用前检查，并在合并前测试；它补充人工审查和测试，不替代。费用随改动复杂度和分析的代码量变化。

**没公开的：** 用什么模型、有多少轮 agent 对话、怎么给发现排序和去重、误报率、审查延迟。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://vercel.com/blog/introducing-vercel-agent（2026-12-15 读）

</details>
