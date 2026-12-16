---
id: vcl-jd-requirements
node: role.jd
type: qa
step: 7
---
## Q
岗位描述的"What you need"和"Bonus"逐条在要什么证据？语言上怎么处理（TypeScript 与 Python）？

## A
**强 TypeScript 是要求；Python 只是"也合适，前提是愿意在 TypeScript 里工作"，不能默认当替代；其余每条都要一个具体故事或作品当证据。**

**必须项：**
- **"7+ years of full-time software engineering experience and strong TypeScript skills. Deep Python experience is a great fit too if you're excited to work in TypeScript"：** 你主力是 Python，所以要**展示读代码的流利度**：讲解一段 AI SDK 的 TS（`streamText`、带 zod 的 tool、route handler 加 `useChat`、`async`/`await`、`Promise.all`），逐行对应熟悉的 Python；再备一个用 TS 写过的小东西（限流器、简单 agent 循环），哪怕写得慢。面试能否用 Python 公开资料没说，要去问。
- **"A track record of moving into new technologies, domains, or roles and doing well there … we hire for how quickly you learn"：** 备 2 到 3 个"从零学新领域并做出成果"的故事，带时间线和结果。
- **"Strong product and UI sense. You care how an AI interaction feels … build a good one without a designer"：** 备一个自己做过的 AI 交互，讲怎么决定状态、错误、停止、反馈。
- **"Full-stack experience and a working knowledge of infrastructure, CI/CD, observability, and how large-scale web apps run"：** 部署流水线、日志与指标、缓存、区域、函数限制。

**加分项：**
- **"agentic systems, AI tooling, or automation frameworks, and especially agents in production. You understand the difference between a demo and a system that works reliably at scale"：** 评测、持久执行、权限、成本、回滚。
- **"LLM APIs (Anthropic, OpenAI, etc.), prompt engineering, or retrieval augmented generation (RAG)"：** 提供商 API 差别、提示缓存、检索（Vercel 语境常是文件系统加 grep，不是向量库）。
- **"Vercel, Next.js, or the modern web deployment ecosystem"：** 自己部署过项目。
- **"sandboxed execution environments, container orchestration, or secure multi-tenant systems"：** microVM 与容器的区别、出站控制、凭据注入、配额与计费。

**原文里的资历信息：** 只有"7 年以上"一个数字，没按职级拆；旧金山基本薪资区间标"Staff level IC and above"。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004（2026-12-15 读）

</details>
