---
id: vcl-agent-features-surfaces
node: agent.product
type: qa
step: 1
---
## Q
Vercel Agent 现在有哪些能力和入口？用什么上下文、什么默认权限？公开资料里哪些没说？

## A
**Vercel Agent 是 Pro 和 Enterprise 上的 Public Beta：多个入口共用一个 agent，默认只读，要改 Vercel 资源先出计划等批准。**

**时间线：**
- **2025-10-23：** 首发即公开测试，两个技能 Code Review 和 Investigations，称"Agent-as-a-Service"。
- **2025-10-31：** 另文详述 Investigations 与异常告警：输入、严重度评估、启用方式。
- **2026-07-21：** "新的 Vercel Agent"：控制台、GitHub、CLI 入口，自有身份，"计划即权限"；Vercel 称已在自己生产环境跑几个月。该文没提 Slack；Slack 文档页无日期，所以 Slack 上线时间在读过的资料里查不到。
- **2026-11-02：** 加入 Security Review。
- **2026-12-14：** 岗位描述说团队正在统一成一个 agent。

**六项能力：**
- **Chat：** 控制台（私有会话，带项目和页面上下文）或 Slack（`@Vercel`）里提问、排查、执行经批准的动作。
- **Code Review：** 审 GitHub PR 的 bug、安全、性能，沙箱里准备修复建议。
- **Security Review：** 由 push 触发，也覆盖直接推送和强制推送到生产分支。
- **Investigations：** 分析异常告警、失败部署、运行时错误、成本或性能问题；需 Observability Plus 和 Agent 计费。
- **Installation：** 分析仓库、装依赖、写集成代码、开 PR 添加 Vercel 产品；不收 Agent 费。
- **Flag cleanup：** 开删除某 feature flag 的 PR，从不自己合并，也不归档 flag。

**上下文与权限：** 用项目、部署、日志、指标、配置、用量、关联仓库；可用沙箱复现问题、验证生成代码、跑检查。

**岗位描述补充：** 自动代码审查、生产异常 AI 调查、"解决大多数客户问题而无需人工介入"的客服 agent、对话式代码生成；统一成跨界面（控制台、CLI、Slack 等）的 agent，具备多步推理、沙箱执行代码、替用户采取真实动作。

**公开资料没有的（别当事实讲）：** 用了哪些模型；调查循环的工具和提示；评测方法和准确率；skill 怎么到达 agent；客服 agent 内部结构；团队规模；统一怎么做。

```mermaid
flowchart TD
  A["多个入口"] --> B["Vercel Agent"]
  B --> C["读：项目 日志<br/>指标 仓库"]
  B --> D["沙箱：<br/>复现 验证"]
  B --> E["写：<br/>先出计划"]
  E --> F["人批准"]
  F --> G["执行"]
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent；https://vercel.com/blog/vercel-agent；https://vercel.com/blog/introducing-vercel-agent；https://job-boards.greenhouse.io/vercel/jobs/6264524004（2026-12-15 读）

</details>
