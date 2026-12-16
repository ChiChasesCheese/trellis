---
id: vcl-comp-vercel-differs
node: company.competitors
type: qa
step: 4
---
## Q
Vercel 自己说它的 agent 和别家有什么不同？哪些是可检验的事实，哪些只是主张，面试里怎么说才不吹？

## A
**Vercel 的差异在"位置"和"权限模型"：它内置在部署平台里，并公开了限制 agent 的权限设计；准确率则没有公开，也没有独立验证。**

**四条主张（2026-07-21 博文和 Agent 文档），逐条看可检验性：**

| 主张 | 能核对的事实 | 缺的东西 |
|---|---|---|
| 内置平台，直接看日志、指标、部署 | 文档写调查"查询告警前后的日志和指标，找相关错误与异常，总结" | 工具设计、日志采样、准确率 |
| 用项目真实的 build、测试、linter 在 Sandbox 验证 | 文档写代码审查"可在沙箱里运行聚焦的测试和类型检查" | 修复不推到 PR，只给仪表盘链接；官方承认"可能漏掉问题或给出错误的修改" |
| 计划式最小权限：身份 `vercel-agent`，默认只读；批准计划后得短期能力；每次调用过三道检查（能力、令牌范围、团队已有权限），检查在平台不在模型 | 授权表、三道检查、计划过期与替换规则 | 官方承认范围比计划文字粗（计划点名某部署，令牌并不限定到它）；请求可能过少或过多；只读也泄漏敏感配置；构建日志可带提示注入 |
| 不可变部署，坏部署"只差一次回滚" | 即时回滚是改指针 | 不回退环境变量和数据库 |

**对比：** Bugbot 有解决率指标；CodeRabbit 沙箱验证脚本加 issue 上下文；Greptile agentic 循环加 wiki；Datadog 假设树加真实事故基准；Resolve 并行调查加独立 Verifier。Vercel 权限写得最细、准确率写得最少：模型、遍数、排序、误报率、评估结果都没公布。

**不吹的说法：** "Vercel 的位置让它拿得到数据和动作（回滚、PR、沙箱验证），还公开了限制 agent 的权限模型；但准确率没有独立验证，这是我最想问的。"

**可问：** 提示词或技能改动上线前过哪些评估？有没有类似解决率的指标？计划范围比文字粗的缺口怎么收紧？

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/vercel-agent；https://vercel.com/docs/agent/investigation；https://vercel.com/docs/agent/pr-review；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/blog/how-vercel-agent-accesses-production-safely（2026-12-15 读，承认的缺口出自这一篇）。

</details>
