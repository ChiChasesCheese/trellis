---
id: vcl-eve-vs-vercel-agent
node: stack.eve-skills
type: qa
step: 3
---
## Q
岗位描述里的概念（skills、子 agent、多入口、审批、沙箱）和 eve 怎么对应？哪些是 Vercel 说过的，哪些只是合理推测？

## A
**Vercel Agent Stack（官方拼图）：** AI SDK（统一调用模型）和 AI Gateway（路由、回退、记账）负责连模型；Workflow SDK（每步检查点）和 Sandbox（每个 agent 一台 microVM）负责执行；Vercel Connect（给每个任务发作用域受限的短期令牌，审计日志把每次调用关联到它代表的用户）和 Chat SDK（一个 agent 同时出现在 Slack、GitHub、Linear、WhatsApp、Discord）负责接入；eve 在最上面。

**对应关系：**

| 岗位描述的概念 | eve 里的对应 | 公开资料说了什么 |
|---|---|---|
| 持久状态扛崩溃 | 会话即 workflow | eve 文档明确 |
| 沙箱里执行代码 | 每个 agent 一个沙箱 | eve 文档明确 |
| 多个入口（控制台、CLI、Slack） | channels | Vercel Agent 的 Slack 和控制台文档明确，没有说用什么实现 |
| 真实动作加审批 | 工具的 `approval`（`always()`、`once()`、`auto()`…） | Vercel Agent 用"计划即权限"，机制与 eve 的 `approval` 不同 |
| 运行时获得新 skill | `defineDynamic` 按调用者算 skill；实验性的 custom-skills 扩展让用户存带版本的 skill | eve 文档明确；Vercel Agent 自己怎么加载没有公开 |

**确定的：** Vercel 在博客里写 eve 是"我们构建和运行自己 agent 的框架"，并且说公司里有一百多个 agent 在生产环境运行：销售线索的 Lead Agent、数据分析的 d0 和 Athena、客服 Vertex（文章写解决 92% 的工单）、内容评审 draft0。还有一个在 Slack 里的路由 agent "V"：所有任务先发给它，它判断哪个 agent 能答并转过去，于是整个 agent 群"像一个 agent"。这是最接近"统一的 agent"的公开做法，但它是公司内部的 agent 群，不是 Vercel Agent 产品。**没有任何公开资料说 Vercel Agent 本身建在 eve 之上。**

**可以安全地说：** "eve 的公开设计里已经有持久会话、沙箱、子 agent、审批、多渠道，还有运行时的动态能力和用户自存的 skill，这些正好是岗位描述里列的东西，我用它当参照来理解问题。"

**不能说：** "Vercel Agent 用 eve"，或"Vercel Agent 的技能就是 eve 的 skills"。也不能说"eve 没有运行时 skill，所以他们必须另造"：eve 有，公开资料没有的是 Vercel Agent 在控制台、Slack、CLI 三个入口、这个规模上具体怎么加载 skill。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/blog/agent-stack；https://vercel.com/docs/agent；https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://eve.dev/docs/guides/dynamic-capabilities；https://eve.dev/docs/experimental/custom-skills（2026-12-15 读）

</details>
