---
id: vcl-ask-team-process
node: role.questions
type: qa
step: 2
---
## Q
招聘沟通和 hiring manager 谈话里，关于流程和团队该问什么？一次 30 分钟的通话先问哪几个？

## A
**先问招聘人员（只有他们知道）：**
1. **流程和时间线：** 几轮、每轮多长、由谁面、整体多久出结果；有没有 take-home。
2. **hiring manager 是谁**，我会不会和他单独谈。
3. **团队现在负责哪几条产品线：** Chat、Code Review、Security Review、Investigations、客服 agent、对话式代码生成，哪些在这个团队里。
4. **现场编码能不能用 Python：** 岗位描述写"strong TypeScript skills"，Python 是"great fit too if you're excited to work in TypeScript"，没有写面试用什么语言。把它当一个关于流程的问题来问。
5. **面试里能不能用 AI 工具**；如果可以，希望你展示什么。（别家公开的做法是自由选择 AI 工具，然后为选择辩护，但这家未必如此。）

**30 分钟的通话只问前三条和第 5 条**；4 如果招聘人员马上能答就问，否则留到和 hiring manager 谈。

**再问 hiring manager 或团队工程师：**
- 系统设计考的是 Vercel 平台设计（部署、构建缓存、日志流）还是通用 agent 设计。
- "价值观面试"具体考什么（Vercel 的价值观页面在公开资料里读不到，不要凭空说价值观是什么）。
- 团队多大，怎么分工；Agent 代码库主要用什么语言；评测、skill 和工具由谁维护。
- 和 Agent Auth、AI Gateway、Agentic Infrastructure 几个相邻团队怎么分界。
- 值班怎么安排：Agent 自己出问题时，谁被叫醒。

**为什么公开资料答不了：** Vercel 没有发布面试流程；团队规模、语言栈、评测方法、模型选择都没有公开；岗位描述只给了职责和要求。

**怎么用：** 招聘沟通里先问流程，面试里再问技术问题；问完记下答案，更新准备清单。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004（2026-12-15 读）

</details>
