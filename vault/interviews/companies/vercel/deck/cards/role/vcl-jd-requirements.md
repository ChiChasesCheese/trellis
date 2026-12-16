---
id: vcl-jd-requirements
node: role.jd
type: qa
step: 7
---
## Q
岗位描述的"What you need"和"Bonus"逐条在要什么证据？语言上怎么处理（TypeScript 与 Python）？

## A
**必须项：**
- **"7+ years of full-time software engineering experience and strong TypeScript skills. Deep Python experience is a great fit too if you're excited to work in TypeScript"：** 岗位描述把 TypeScript 放在前面，Python 是"也合适，前提是愿意在 TypeScript 里工作"。要诚实面对这一点：Python 是你自己选的主力语言，岗位要的是强 TypeScript，所以不要把 Python 当成可以默认的替代。能做的是**展示读代码的流利度**：能读懂并讲解一段 AI SDK 的 TS（`streamText`、带 zod 的 tool、route handler 加 `useChat`、`async`/`await`、`Promise.all`），把它逐行对应到你熟悉的 Python 写法；准备一个你用 TS 写过的小东西（限流器、简单的 agent 循环都可以），哪怕写得慢。至于面试里能不能用 Python，把它当作一个关于流程的问题去问，公开资料没有说。
- **"A track record of moving into new technologies, domains, or roles and doing well there … we hire for how quickly you learn"：** 要准备 2 到 3 个"从零学一个新领域并做出成果"的具体故事，带时间线和结果。
- **"Strong product and UI sense. You care how an AI interaction feels … build a good one without a designer"：** 准备一个你自己做过的 AI 交互，讲你怎么决定它的状态、错误、停止、反馈。
- **"Full-stack experience and a working knowledge of infrastructure, CI/CD, observability, and how large-scale web apps run"：** 部署流水线、日志与指标、缓存、区域、函数限制这一类知识。

**加分项：**
- **"agentic systems, AI tooling, or automation frameworks, and especially agents in production. You understand the difference between a demo and a system that works reliably at scale"：** 讲评测、持久执行、权限、成本、回滚这些把 demo 变成系统的东西。
- **"LLM APIs (Anthropic, OpenAI, etc.), prompt engineering, or retrieval augmented generation (RAG)"：** 提供商 API 的差别、提示缓存、检索（在 Vercel 的语境里常是文件系统加 grep，而不是向量库）。
- **"Vercel, Next.js, or the modern web deployment ecosystem"：** 自己部署过项目。
- **"sandboxed execution environments, container orchestration, or secure multi-tenant systems"：** microVM 与容器的区别、出站控制、凭据注入、配额与计费。

**关于这些信息本身：** 岗位描述只写了"7 年以上"这一个资历数字，没有按职级拆；旧金山基本薪资区间标注为"Staff level IC and above"，这是原文，不展开解读。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004（2026-12-15 读）

</details>
