---
id: vcl-access-say-approval-design
node: agent.access
type: qa
step: 5
---
## Q
面试里被问"设计一个能改生产资源的 agent 的审批流程"，怎么答？

## A
**口述顺序：**
1. 默认只读，读自动通过；任何写生产资源的动作要先出计划，计划里列出确切的目标、操作、权限范围和风险。
2. 批准只覆盖这份计划；后续请求改变目标或操作就产生新计划；批准会过期；每份计划只决定一次。
3. 展示实际效果或 diff，不只是一段描述（"重新部署上一个成功的构建"，比"需要 read-write:deployment"更好）；让低风险、可逆的动作在边界内自动通过，避免审批疲劳。
4. 审计：记录谁、哪份计划、哪个系统事件；密钥不回显。
5. 强制放在系统层：批准产生短期令牌，平台每次调用检查令牌权限、计划是否仍然有效、用户本来的权限；模型的提示不是执行依据。
6. Vercel 的取舍可以拿来讨论：创建 GitHub PR 不需要计划批准，但设计上只在用户要求修复或接受提议后才开。文档没有写理由，我的推理是 PR 可审查、可撤回，所以风险低于直接改生产资源。

**追问与一句话回答：**
- **批准和停止同时到达？** 状态机里只有"停止还没改变状态"才能从 waiting 变 active，执行前再检查一次 active。
- **批准人能给出自己没有的权限吗？** 不能，授权受用户已有权限限制。
- **scope 粗于计划文字怎么办？** Vercel 自己承认；对策是让令牌携带资源范围，并在计划里写清楚令牌真正限制什么。
- **怎么避免审批疲劳？** 区分读基线和写；对可逆低风险动作按边界自动通过；对不可逆的动作单独强调。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/permissions；https://vercel.com/blog/how-vercel-agent-accesses-production-safely；https://vercel.com/docs/agent/chat/github（2026-12-15 读）

</details>
