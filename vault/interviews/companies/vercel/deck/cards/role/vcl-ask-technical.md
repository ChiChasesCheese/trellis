---
id: vcl-ask-technical
node: role.questions
type: qa
step: 1
---
## Q
面试最后反问环节，哪些技术问题是公开资料答不了、又最能判断这个岗位的？怎么问才显得是好奇而不是挑刺？

## A
**问法：** 每个问题先说"我读到了 X"，再问"你们是怎么想 Y 的"，用好奇的口气问工作里的取舍，不要评判他们公开写下的设计。这一组适合问**团队里的工程师或 hiring manager**，不适合在招聘沟通里问。

1. **动态 skill 注入（面向工程师）：** "我读到 eve 的 custom-skills 有版本、三种应用模式、作用域和发布审批。Agent 统一之后的 skill 层，是在这个模型上扩展，还是有不同的约束？它在控制台、Slack、CLI 三个入口怎么决定加载哪些？"（岗位描述第五条；eve 的 `defineDynamic` 和 custom-skills）
2. **激活可靠性（面向工程师）：** "Vercel 的评测里 skill 默认有 56% 的用例没被调用，常驻索引表现更好。在 Agent 里你们是怎么看这件事的？上线一个新 skill，会看什么指标？"
3. **计划与 scope（面向工程师）：** "博客里写到 scope 比计划文字粗：计划写了 deployment X，令牌并不只限于 X。我很好奇团队现在怎么处理这个差距，是让令牌带资源范围，还是主要靠运行时再检查？"
4. **读到的内容里的指令（面向工程师）：** "文章提到 agent 可能在构建日志这类内容里遇到恶意指令，计划和作用域限制了能做什么。除了这些，在读取和使用工具之间还有哪些保护？"
5. **读基线（面向工程师）：** "只读基线包括环境变量，且自动批准，我理解这是为了让调查先行。你们怎么看读到的敏感值该去哪里、不该去哪里？"
6. **评测门槛（面向 hiring manager 或工程师）：** "Code Review 和 Investigations 的改动上线前有什么评测门槛？有没有衡量建议的修复被用户真正采纳比例的指标？"
7. **统一的架构（面向 hiring manager）：** "把 Code Review、Investigations、客服、对话式代码生成合成一个 agent，我在博客里看到'很快会按需委派给专家'。现在更接近一个循环加许多 skill，还是路由到专家 agent？"
8. **模型选择与回退（面向工程师）：** "模型是怎么选的，是按功能固定，还是按步骤路由？某个提供商出问题时 Agent 怎么降级？"
9. **怎么算调查好用（面向 hiring manager）：** "Investigations 的结果，团队怎么判断它真的帮到了用户？根因不确定时，产品怎么表达？"
10. **持久执行的粒度（面向工程师）：** "一次调查是一个 workflow run 吗？长会话怎么看 25,000 个事件的上限？"

**不要问的：** 能在文档里查到的东西（价格、限额）。**时间不够只问三个：** 1（skill）、3（计划与 scope）、9（怎么算好用）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals；https://vercel.com/blog/how-vercel-agent-accesses-production-safely；https://eve.dev/docs/experimental/custom-skills（2026-12-15 读）

</details>
