---
id: vcl-jd-say-platform-tools
node: role.jd
type: qa
step: 8
---
## Q
面试里被问"设计教 agent 理解 Vercel 平台的工具和技能集：部署、函数、日志、指标、DNS"，怎么答？

## A
**先说明：** 这是按岗位描述做的设计推理，公开资料没有这个团队的实际工具清单。

**口述顺序：**
1. 先做只读工具：列出和查看部署、构建日志、运行时日志和请求日志（带过滤）、指标查询、域名和 DNS 记录、项目设置、环境变量的名字而不是值、最近的变更。每个工具返回有界的结果。
2. 有风险或结构化的操作用类型化工具；用于探索时给一个薄的命令行工具（Vercel CLI 加 JSON 输出）；文档和知识库搜索作为检索（Vercel 的 CLI 已有 `vercel docs search` 和 `vercel kb search`）。
3. 把"过程"做成 skill：诊断一个 500、修复失败的构建、检查域名配置错误、解释成本突然上升；任务类型匹配时再加载。
4. 写操作（重新部署、改环境变量、回滚）放在计划批准之后；权限映射到用户自己已有的权限。
5. 每个 skill 用回放的真实案例评测；工具输出设上限；工具 schema 带版本。

**追问与一句话回答：**
- **环境变量值要不要给模型？** 更安全的做法是只给名字；Vercel 的设计是读自动通过且值可读，只要求不复述，所以是软约束，我会想办法收窄。
- **日志太大怎么办？** 先用指标定位路由和时间窗口，再用过滤取一小段；工具返回前截断并告诉模型被截断了。
- **工具太多怎么办？** 按任务类型预选（`activeTools`），或把工具分到子 agent。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/cli/logs；https://vercel.com/docs/cli/metrics；https://vercel.com/docs/agent/chat/permissions（2026-12-15 读）

</details>
