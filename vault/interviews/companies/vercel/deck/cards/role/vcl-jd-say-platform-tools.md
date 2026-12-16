---
id: vcl-jd-say-platform-tools
node: role.jd
type: qa
step: 8
---
## Q
面试里被问"设计教 agent 理解 Vercel 平台的工具和技能集：部署、函数、日志、指标、DNS"，怎么答？

## A
**有界只读工具，诊断流程做成按需加载的 skill，写操作在批准之后，skill 用真实案例回放评测。** 按岗位描述推理，公开资料没有这个团队的实际工具清单。

1. 只读工具：部署、构建日志、运行时与请求日志（带过滤）、指标、域名和 DNS 记录、项目设置、环境变量的名字而不是值、最近变更；每个返回有界结果。
2. 有风险或结构化的操作用类型化工具；探索时给薄命令行工具（Vercel CLI 加 JSON 输出）；文档搜索作检索（CLI 已有 `vercel docs search`、`vercel kb search`）。
3. "过程"做成 skill：诊断 500、修复失败构建、查域名配置错误、解释成本突涨；任务类型匹配才加载。
4. 写操作（重新部署、改环境变量、回滚）放计划批准之后；权限映射到用户自己已有的权限。
5. 每个 skill 用回放的真实案例评测；工具输出设上限；工具 schema 带版本。

**追问：**
- **环境变量值给不给模型？** 更安全是只给名字；Vercel 读自动通过且值可读，只要求不复述，是软约束，我会收窄。
- **日志太大？** 先用指标定位路由和窗口，再过滤取一小段；返回前截断并告诉模型被截断了。
- **工具太多？** 按任务类型预选（`activeTools`），或分到子 agent。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/cli/logs；https://vercel.com/docs/cli/metrics；https://vercel.com/docs/agent/chat/permissions（2026-12-15 读）

</details>
