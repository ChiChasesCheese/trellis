---
id: aie-hitl-plan-scoped-approval
node: t04.human-in-the-loop-approval-escalation
type: qa
step: 6
tags: [实践]
---
## Q
**Human-in-the-loop · 审批的范围：一次批准到底批准了什么？**｜实践 · 必会

用户批准了"把 `acme/web` 项目的环境变量 `API_URL` 改成新地址"。执行前，用户追问了一句"顺便把 payments 项目也改了吧"。agent 能沿用刚才的批准吗？批准留多久？

## A
**批准绑定一份 plan，不绑定会话，也不绑定某个人**；原因是 agent 的输入不可信，人批准的必须是一张精确、不会事后变宽的清单。

**plan 是什么：** 一个离散工作单元，列出每个任务的**具体目标**（哪个项目、哪个资源）、**操作**（读、改、删）、**scope** 和**风险**。写到 `acme/web` 的 `API_URL`，"更新配置"不够。

**推出的规则：**
- **只覆盖清单内的事：** 目标、操作、scope、风险任一项变宽就不在范围内。例子里"也改 payments"是新目标，要新 plan 重新审批；同一批准人补充范围内细节（把 `API_URL` 的值写精确）可沿用。
- **一份 plan 只决定一次：** 批准或取消后按钮失效，防双击和两人各点一次（此条与下条"过期"来自 Vercel Agent 的 Slack 审批流，别的产品可能不同）。
- **批准会过期：** 到期自动取消并告知用户（默认拒绝）；计划完成或取消后权限失效。
- **拒绝就是不执行**，不退一步"部分执行"。

**给人看效果，不看描述：** "将把 `API_URL` 从 `https://old` 改为 `https://new`，影响 `acme/web` 的 production"，附 diff；"优化环境配置"会让人批准自己没看懂的东西。

**审批疲劳：** 只对越界写要 plan 批准；读（项目、部署、日志、指标）自动通过；低风险可撤销的动作在边界内放行，否则人会不看就点。需要比只读更高权限的**读**同样要批准，风险看 scope，不看动作名字。

```mermaid
flowchart TD
  A["用户请求"] --> B{"只读？"}
  B -- "是" --> C["自动执行"]
  B -- "否" --> D["生成 plan"]
  D --> E["人批准一次"]
  E --> F["按原 plan 执行"]
  F --> G["用户追加：目标或操作变了"]
  G --> D
  E --> H["过期 / 取消：不执行"]
```

**与 OAuth scope：** plan 里的 scope 是临时提权，批准通过才获得，计划结束失效；平时只持有只读权限，所以会话被注入指令，攻击者拿到的也只是只读。

**限制：强制执行靠 scope，不靠计划文字。** Vercel 工程博客（2026-10-23）承认 scope 比计划文字粗：计划写"部署 X"，令牌不会自动只对 X 有效；令牌能做什么由 scope 和用户原有权限决定，API 逐次校验。计划文字是给人审的契约，要收窄就在 scope 与资源范围设计上下功夫，并让执行层核对"这次调用的目标是否在计划内"。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Agent 权限文档 vercel.com/docs/agent/chat/permissions 与 Slack 文档 vercel.com/docs/agent/chat/slack（Plans and approvals、Approval process）；博客《How Vercel Agent accesses production safely》（2026-10-23，scope 粒度）；均 2026-12-15 读。这些文档描述的是产品当前（Public Beta）的行为，会变

</details>
