---
id: vcl-agent-say-cost
node: agent.product
type: qa
step: 6
---
## Q
面试里被问"估算并控制一个 agent 每次运行、每个租户的成本"，怎么答？

## A
**口述顺序：**
1. 成本 = 输入 token × 价格 + 输出 token × 价格（+ 缓存读写）；每一步重发历史，所以成本随步数增长得比线性更快。
2. 手段：提示缓存、简单步骤用小模型、少走几步、缩短工具输出、非交互场景批处理。
3. 在代码里按运行和按租户设预算，带归因标签；耗尽就拒绝或降级。
4. Vercel Agent 的做法可以当一个具体例子：服务商 token 原价不加价，再加每百万 token $0.25 的 Vercel Token Rate，输入、输出、缓存都计；Chat 每人每天 50 条免费消息，批准计划一定计费；Code Review、Security Review、Investigations 没有免费额度；每个自动功能都有独立开关，Usage 页能看按功能的用量。
5. 注意"自动触发"的成本放大：Security Review 每次 push 一次审查，Investigations 按读取的日志指标量变化，所以要能按功能关掉并设告警。

**追问与一句话回答：**
- **怎么估算上限？** 步数上限乘每步最大上下文；再乘并发。步数默认 20 不是预算，是保险丝。
- **一个租户把预算吃光了怎么办？** 先降级（便宜模型、禁用重功能），再拒绝新的自动任务，已经批准的写操作要能完成。
- **加价和不加价怎么选？** Vercel 选了"服务商原价加一个按 token 的平台费"，好处是对客户透明、模型涨价不被吞掉。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pricing（2026-12-15 读）

</details>
