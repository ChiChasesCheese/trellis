---
id: vcl-jd-about-role
node: role.jd
type: qa
step: 1
---
## Q
Vercel Agent 团队的岗位描述开头两段说了什么？每一句背后是什么产品和技术？同期还有哪些相邻岗位？

## A
**岗位要做的是一个"有经验的基础设施工程师"型 agent，把已发布的审查、调查、客服、代码生成统一成一个贯穿 dashboard、CLI、Slack 的 agent；开头每一句都对应一个已有产品或能力。**

**原文（更新于 2026-12-14，混合办公，纽约市）：** "Vercel is the agentic infrastructure company, freeing people and agents to ship what's next." 以及 "built in the open and trusted by OpenAI, PayPal, Ramp, Supreme, and millions of developers worldwide."

**角色那一段，一句一句看：**
- **"deploying on Vercel should feel like adding a seasoned infrastructure engineer to your team"：** 要懂平台（部署、函数、日志、域名）和故障方法。
- **"investigates incidents before you see them"：** Investigations：告警触发，自动查日志和指标，人上线前就有结论。
- **"fixes failing builds"：** 读构建日志、找错误配置、请求权限去改、在沙箱里测试构建。
- **"reviews code with deep production context"：** Code Review 加生产信号（错误、延迟、部署历史）。
- **"answers questions about your running app with the authority of someone who has read the logs"：** Chat，答案必须基于真实日志和指标。
- **"spans multiple shipped products"：** 自动代码审查、生产异常的 AI 调查、"解决大多数客户问题而无需人工介入"的客服 agent、对话式代码生成。
- **"unifying these into a single agent that appears pervasively across surfaces (dashboard, CLI, Slack, and many more)"：** 一个 agent 多个入口，多步推理、沙箱里执行代码、替你采取真实动作。怎么统一，公开资料没说：可以是一个循环加许多 skill，或路由到专家 agent；Vercel 文章说"很快会按需委派给专家"（如深度安全审查、设计与体验审查）。
- **工作方式：** 一周 3 天在纽约办公室。旧金山基本薪资 $232,000 到 $348,000（"Staff level IC and above"），其他地点可能调整；含股权，可能有奖金。

**同期相邻岗位（官方发布，更新于 2026-12-09 到 12-15）：**
- **Agentic Infrastructure（旧金山、纽约）：** 构建和部署生命周期：webhook、数据库 schema、可扩展 API，每天数百万次构建；要求 AWS、Terraform。
- **Agent Auth（旧金山）：** "让 agent 证明自己是谁、代表用户和团队行动、获得有作用域、有时限、可审计的访问"；OAuth 2.x、OIDC、面向 agent 的协议。
- **AI Gateway（旧金山）：** 统一 API、限流管理、智能故障转移。
- 我的解读（不是 Vercel 的说明）：agent 身份授权、模型路由、构建系统各有团队，Agent 团队建立在它们之上；面试要分清"我们的"和"相邻团队提供的"。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/vercel-agent；https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://job-boards.greenhouse.io/vercel/jobs/6242246004；https://job-boards.greenhouse.io/vercel/jobs/6199608004；https://job-boards.greenhouse.io/vercel/jobs/5798406004（2026-12-15 读）

</details>
