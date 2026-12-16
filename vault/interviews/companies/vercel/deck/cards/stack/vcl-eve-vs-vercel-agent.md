---
id: vcl-eve-vs-vercel-agent
node: stack.eve-skills
type: qa
step: 3
---
## Q
岗位描述里的概念（skills、子 agent、多入口、审批、沙箱）和 eve 怎么对应？哪些是 Vercel 说过的，哪些只是合理推测？

## A
**eve 的公开设计覆盖了岗位描述里的概念，但没有任何公开资料说 Vercel Agent 本身建在 eve 之上；把 eve 当参照，别当实现。**

**Vercel Agent Stack（官方拼图）：** AI SDK（统一调模型）和 AI Gateway（路由、回退、记账）连模型；Workflow SDK（每步检查点）和 Sandbox（每 agent 一台 microVM）负责执行；Vercel Connect（每任务发作用域受限的短期令牌，审计日志把调用关联到代表的用户）和 Chat SDK（一个 agent 同时在 Slack、GitHub、Linear、WhatsApp、Discord）负责接入；eve 在最上面。

| 岗位描述的概念 | eve 里的对应 | 公开资料说了什么 |
|---|---|---|
| 持久状态扛崩溃 | 会话即 workflow | eve 文档明确 |
| 沙箱里执行代码 | 每个 agent 一个沙箱 | eve 文档明确 |
| 多入口（控制台、CLI、Slack） | channels | Vercel Agent 的 Slack 和控制台文档明确，没说用什么实现 |
| 真实动作加审批 | 工具的 `approval`（`always()`、`once()`、`auto()`…） | Vercel Agent 用"计划即权限"，机制与 eve 的 `approval` 不同 |
| 运行时获得新 skill | `defineDynamic` 按调用者算 skill；实验性 custom-skills 让用户存带版本的 skill | eve 文档明确；Vercel Agent 自己怎么加载没公开 |

**确定的：** Vercel 博客称 eve 是"我们构建和运行自己 agent 的框架"，公司里一百多个 agent 在生产跑：销售线索 Lead Agent、数据分析 d0 和 Athena、客服 Vertex（文章称解决 92% 工单）、内容评审 draft0。Slack 里还有路由 agent "V"：任务先发给它，它判断哪个 agent 能答并转过去，整个群"像一个 agent"。这最接近"统一的 agent"，但是公司内部的 agent 群，不是 Vercel Agent 产品。

**可以说：** "eve 的公开设计已有持久会话、沙箱、子 agent、审批、多渠道、运行时动态能力和用户自存 skill，正是岗位描述列的东西，我用它当参照理解问题。"

**不能说：** "Vercel Agent 用 eve"；"Vercel Agent 的技能就是 eve 的 skills"；"eve 没有运行时 skill 所以他们必须另造"（eve 有，没公开的是 Vercel Agent 在三个入口、这个规模上怎么加载 skill）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/blog/agent-stack；https://vercel.com/docs/agent；https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://eve.dev/docs/guides/dynamic-capabilities；https://eve.dev/docs/experimental/custom-skills（2026-12-15 读）

</details>
