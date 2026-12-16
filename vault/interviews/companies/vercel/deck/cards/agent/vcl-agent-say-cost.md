---
id: vcl-agent-say-cost
node: agent.product
type: qa
step: 6
---
## Q
面试里被问"估算并控制一个 agent 每次运行、每个租户的成本"，怎么答？

## A
**成本随步数增长得比线性快（每步重发历史），所以要在代码里按运行和按租户设预算，并能按功能关掉自动触发。**
1. **公式：** 输入 token × 价 + 输出 token × 价（+ 缓存读写）。
2. **手段：** 提示缓存、简单步骤用小模型、少走几步、缩短工具输出、非交互场景批处理。
3. **预算：** 按运行和租户设预算并带归因标签；耗尽就拒绝或降级。
4. **Vercel Agent 例子：** 服务商 token 原价加每百万 token $0.25（输入、输出、缓存都计）；Chat 每人每天 50 条免费，批准计划一定计费；Code Review、Security Review、Investigations 无免费额度；每个自动功能有独立开关，Usage 页按功能看用量。
5. **自动触发放大成本：** Security Review 每次 push 一次审查，Investigations 随读取的日志指标量变化，要能按功能关掉并设告警。

**追问：**
- **估算上限？** 步数上限乘每步最大上下文，再乘并发；默认 20 步是保险丝不是预算。
- **租户预算吃光？** 先降级（便宜模型、禁用重功能），再拒绝新的自动任务，已批准的写操作要能完成。
- **加价还是不加价？** Vercel 选"服务商原价加按 token 平台费"：对客户透明，模型涨价不被吞掉。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pricing（2026-12-15 读）

</details>
