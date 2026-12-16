---
id: vcl-lessons-say-workflow-vs-agent
node: agent.lessons
type: qa
step: 7
---
## Q
面试里被问"什么时候用固定工作流，什么时候用 agent？最简单能用的是什么"，怎么答？

## A
**能预先写下路径就用工作流，只有路径写不下才用 agent，因为 agent 每一步的错误会累积，还要付延迟和钱。**
1. 工作流：代码决定路径（串联、路由、并行、协调者加工作者、评估者加优化者）；agent：模型在循环里决定下一步。
2. 先一次调用，再工作流，路径无法预先写下才用 agent；理由必须是任务确实需要的灵活性。
3. Vercel 的经验：挑"认知负荷低、重复度高"的任务，人留在有后果的决定上。销售线索 agent 和滥用检测 agent 都是线性流水线，最后人工审核：线索 agent 让一人干 10 人的初筛，滥用 agent 第一版关单时间缩短 59%。
4. Vercel Agent 的调查是"路径不能预先写下"的典型，所以是 agent；写操作被约束在计划和审批的工作流里。

**追问：**
- **怎么证明需要 agent？** 拿一批真实任务看固定流程覆盖多少；覆盖不了的尾部才是 agent 的价值。
- **混合？** 外层固定流程，某一步给 agent 有边界的子任务和预算。
- **错误累积的数字感？** 每步 95%，10 步全成功约 60%（0.95¹⁰ ≈ 0.599）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/what-we-learned-building-agents-at-vercel（2026-12-15 读）

</details>
