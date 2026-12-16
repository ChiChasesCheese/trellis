---
id: vcl-core-tradeoffs
node: core
type: qa
step: 6
---
## Q
做这类 agent 最常被追问的五个取舍，各自怎么答？

## A
**答法：每个取舍先说判断标准，再说选择，再说代价。**

1. **固定工作流还是 agent 循环？** 步骤事先知道就用工作流：便宜、可测、可预期。下一步要看上一步的结果才知道（排查就是这样），才用 agent。先上最简单能用的。
2. **很多专用工具，还是少而通用的工具？** Vercel 的数据 agent d0 把 17 个专用工具换成"Sandbox 里的 bash 加一个执行 SQL 的工具"，5 个代表查询上平均耗时 274.8 秒降到 77.4 秒，成功 4/5 变 5/5，token 少 37%。前提：模型够强、数据有整理好的语义层；样本只有 5 个查询。
3. **一个 agent 加很多 skill，还是路由到专家 agent？** 先一个循环，按需加载 skill，上下文里只装当前用得上的；某类任务需要不同的工具、权限或评测时再拆专家。Vercel 说会按需委派给专家（如深度安全审查）。
4. **什么能自动做，什么要人批准？** 按"能不能撤回、影响多大"分：读自动；改生产资源要计划和批准。开 PR：权限文档写不需要计划批准，博客却把它列进要批准的动作，两者不一致；我的理由是合并前还有人评审，PR 可以关掉。
5. **审查评论多报还是少报？** 少报：一条错评论让用户对所有评论失去信任。每条先在 Sandbox 验证，修复不自动提交。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools；https://vercel.com/blog/vercel-agent；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/blog/how-vercel-agent-accesses-production-safely（2026-12-15 读）

</details>
