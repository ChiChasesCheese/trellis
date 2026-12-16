---
id: vcl-jd-about-role
node: role.jd
type: qa
step: 1
---
## Q
Vercel Agent 团队的岗位描述开头两段说了什么？每一句背后是什么产品和技术？同期还有哪些相邻岗位？

## A
**原文（更新于 2026-12-14，混合办公，纽约市）：** "Vercel is the agentic infrastructure company, freeing people and agents to ship what's next." 以及 "built in the open and trusted by OpenAI, PayPal, Ramp, Supreme, and millions of developers worldwide."

**角色那一段，一句一句看：**
- **"deploying on Vercel should feel like adding a seasoned infrastructure engineer to your team"：** 产品目标是"一个有经验的基础设施工程师"，所以要同时懂平台（部署、函数、日志、域名）和故障方法。
- **"investigates incidents before you see them"：** 对应 Investigations：告警触发，自动查日志和指标，在人上线之前就有结论。
- **"fixes failing builds"：** 对应读构建日志、找出错误配置、请求权限去改、在沙箱里测试构建。
- **"reviews code with deep production context"：** 对应 Code Review，加上生产环境的信号（错误、延迟、部署历史）。
- **"answers questions about your running app with the authority of someone who has read the logs"：** 对应 Chat，答案必须基于真实日志和指标，不是猜。
- **"spans multiple shipped products"：** 自动代码审查、对生产异常的 AI 调查、"解决大多数客户问题而无需人工介入"的客服 agent、对话式代码生成。
- **"unifying these into a single agent that appears pervasively across surfaces (dashboard, CLI, Slack, and many more)"：** 一个 agent 多个入口，具备多步推理、沙箱里执行代码、替你采取真实动作。这是统一的目标，公开资料没有说明怎么做。可以带去的设计姿态有两种：一个循环加许多 skill，或者路由到专家 agent；Vercel 自己在文章里说"很快会按需委派给专家"（比如深度安全审查、设计与体验审查）。
- **工作方式：** 一周 3 天在纽约办公室。薪酬：旧金山基本薪资 $232,000 到 $348,000（"Staff level IC and above"），其他地点可能调整；含股权，可能有奖金。

**同期的相邻岗位（官方发布，更新于 2026-12-09 到 12-15）：**
- **Agentic Infrastructure（旧金山、纽约）：** 构建和部署生命周期：webhook、数据库 schema、可扩展 API，每天数百万次构建；要求 AWS、Terraform。
- **Agent Auth（旧金山）：** "让 agent 证明自己是谁、代表用户和团队行动、获得有作用域、有时限、可审计的访问"；OAuth 2.x、OIDC、面向 agent 的协议。
- **AI Gateway（旧金山）：** 统一 API、限流管理、智能故障转移。
- 这几份说明：agent 的身份与授权、模型路由、构建系统各有自己的团队；Agent 团队的工作建立在它们之上，面试时要分清哪些是"我们团队的"，哪些是"相邻团队提供的"。这是对岗位描述的解读，不是 Vercel 的说明。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/vercel-agent；https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://job-boards.greenhouse.io/vercel/jobs/6242246004；https://job-boards.greenhouse.io/vercel/jobs/6199608004；https://job-boards.greenhouse.io/vercel/jobs/5798406004（2026-12-15 读）

</details>
