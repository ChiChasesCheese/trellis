---
id: aie-hitl-prod-write-answer
node: t04.human-in-the-loop-approval-escalation
type: qa
step: 7
tags: [面试]
---
## Q
**Human-in-the-loop · 面试里被问：给能改生产资源的 agent 设计审批流程**｜面试 · 必会

## A
**默认只读，任何生产写都先过一份 plan 的人工批准**；原因是 agent 读到的日志、PR 都可能带注入，模型的判断不能当边界。按这个顺序说：

- **默认只读：** 读项目、部署、日志、指标自动通过；写生产资源先出 plan（具体目标、操作、scope、风险）。
- **审批只覆盖这份 plan：** 追问让目标、操作、scope、风险变宽，就作废旧批准、生成新 plan；一份 plan 一次决定；批准会过期，过期按拒绝。
- **给人看效果：** 展示 diff 或精确变更（资源、旧值到新值），不展示"我打算优化配置"。
- **审批疲劳：** 低风险可撤销的动作在边界内放行，打扰留给越界的写。
- **审计链：** 要能回答"谁批准了哪份 plan，系统何时做了什么"。至少三类事件：会话开始（记用户）、权限请求（系统事件）、批准（记用户）；写操作归属到人。再加一条自己的设计：批准事件存 plan 的 hash，事后能证明执行的就是被批准的那份（非某产品的字段）。
- **秘密不出口：** 密钥不写进回答和审计日志，只用变量名；读权限也按团队和项目收窄。

```mermaid
sequenceDiagram
  participant U as 用户
  participant A as agent
  participant P as 审批服务
  participant R as 生产资源
  participant L as 审计日志
  U->>A: 把 API_URL 改成新值
  A->>P: 提交 plan
  P->>L: 系统事件：请求提权
  P->>U: 展示 diff
  U->>P: 批准
  P->>L: 用户事件：批准 plan
  A->>R: 按 plan 执行
  R-->>L: 变更记录，归属用户
```

**取舍：创建 GitHub PR 要不要 plan 审批。** Vercel Agent 的两份公开材料不一致，要分开说：
- 权限文档（2026-09-18 更新）：创建、更新、关闭 PR **不需要** plan 审批，但只在用户要求修复或要 PR、或接受它提出的 PR 之后才做。
- 工程博客（2026-10-23）：把"打开 GitHub PR 这类外部动作"列入需要审批的 plan。
- 我判断不了哪个反映当前行为（Public Beta，会变），面试里说"文档这样、博客那样，以产品当前行为为准并确认"，不断言。

**我的推理（页面没写）：** PR 不改生产，要人评审并合并才生效，可关闭可回滚，所以可以免审批。代价：PR 内容仍可能带恶意改动，要靠合并前评审和 CI；创建者归属要在记录里查得到。

**面试官可能追问：**
- **"批准后计划被偷偷改了？"** 批准存 plan 的 hash，恢复时重算比对，不一致拒绝（同时核对审批人身份和权限）。
- **"用户一直不处理？"** 到期自动取消，通知发起人。
- **"被日志里的注入骗了？"** 注入只拿到读权限，写还得过人。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Agent 权限文档 vercel.com/docs/agent/chat/permissions（授权级别表、GitHub 写不需 plan 审批、Sensitive data；last_updated 2026-09-18）；Vercel 博客《How Vercel Agent accesses production safely》（2026-10-23）；均 2026-12-15 读

</details>
