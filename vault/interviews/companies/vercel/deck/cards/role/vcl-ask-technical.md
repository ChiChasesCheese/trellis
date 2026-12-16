---
id: vcl-ask-technical
node: role.questions
type: qa
step: 1
---
## Q
面试最后反问环节，哪些技术问题是公开资料答不了、又最能判断这个岗位的？怎么问才显得是好奇而不是挑刺？

## A
**只问团队里的工程师或 hiring manager，不在招聘沟通里问；句式固定：先说"我读到了 X"，再问"你们怎么想 Y"，问取舍，不评判他们公开写下的设计。时间不够只问 1、3、9。**

1. **动态 skill 注入（工程师）：** "eve 的 custom-skills 有版本、三种应用模式、作用域和发布审批。Agent 统一后的 skill 层是在这个模型上扩展，还是有不同约束？控制台、Slack、CLI 三个入口怎么决定加载哪些？"（岗位描述第五条；eve 的 `defineDynamic`）
2. **激活可靠性（工程师）：** "Vercel 评测里 skill 默认有 56% 用例没被调用，常驻索引更好。Agent 里怎么看？上线新 skill 看什么指标？"
3. **计划与 scope（工程师）：** "博客写到 scope 比计划文字粗：计划写了 deployment X，令牌并不只限于 X。现在是让令牌带资源范围，还是主要靠运行时再检查？"
4. **读到内容里的指令（工程师）：** "agent 可能在构建日志里遇到恶意指令；除了计划和作用域，读取和使用工具之间还有哪些保护？"
5. **读基线（工程师）：** "只读基线含环境变量且自动批准，我理解是为了调查先行。读到的敏感值该去哪里、不该去哪里，怎么管？"
6. **评测门槛（hiring manager 或工程师）：** "Code Review 和 Investigations 改动上线前有什么评测门槛？有没有衡量建议的修复被采纳比例的指标？"
7. **统一架构（hiring manager）：** "博客说'很快会按需委派给专家'。现在更接近一个循环加许多 skill，还是路由到专家 agent？"
8. **模型选择与回退（工程师）：** "模型按功能固定还是按步骤路由？某个提供商出问题时怎么降级？"
9. **怎么算调查好用（hiring manager）：** "怎么判断 Investigations 真的帮到用户？根因不确定时产品怎么表达？"
10. **持久执行粒度（工程师）：** "一次调查是一个 workflow run 吗？长会话怎么看 25,000 个事件上限？"

**不要问**文档里查得到的（价格、限额）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals；https://vercel.com/blog/how-vercel-agent-accesses-production-safely；https://eve.dev/docs/experimental/custom-skills（2026-12-15 读）

</details>
