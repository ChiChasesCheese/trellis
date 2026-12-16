---
id: aie-hitl-wait-days-answer
node: t04.human-in-the-loop-approval-escalation
type: qa
step: 5
tags: [面试]
---
## Q
**Human-in-the-loop · 面试里被问：agent 要等人审批几个小时甚至几天，durable workflow 怎么等、怎么恢复？**｜面试 · 必会

## A
**挂起一个带 token 的 hook 来等，不占计算；和定时器竞速并写死超时的结果；恢复时重新验证审批人。** 要点：

- **挂起，不占计算：** workflow 里创建一个 hook（带 token 的等待点）并 await。引擎把状态存在事件日志里，挂起期间没有进程或函数在占着；`sleep` 是同一机制的定时器版本。审批页面或聊天按钮用 token 调用 resume，引擎重放日志到这一点继续；
- **和定时器竞速，并定义超时的结果：** `Promise.race([hook, sleep("24h")])`（JS 版 Workflow SDK 的写法）。超时就把计划标成过期、通知发起人，**不执行**；不要因为等太久就自动批准。要重复等待（发提醒再等），hook 的 promise 创建一次，每轮竞速用同一个；
- **token 只路由，不认证：** 恢复入口里验证审批人身份、他对这个具体动作的权限、请求仍与他审阅的版本一致（对规范化后的 plan 算 hash 比对），并确认没有过期；
- **幂等地恢复：** 重复点击、重试要返回"已使用"而不是再执行一次，已用标记用带条件的原子更新；
- **审批与执行分开记录：** 审批记"谁在何时批准了哪份 plan（hash）"，执行记"系统做了什么、结果如何"，能查出"批准了没执行"和"执行了没有对应审批"；
- **与 Temporal 同一思路：** hook 对应 signal，sleep 对应 durable timer；边界情况是信号发给已经结束的 run 会报错（回调方转补偿，别无限重试），重复信号靠业务事件 id 去重。

```mermaid
sequenceDiagram
  participant W as 工作流
  participant H as 审批人
  participant G as 恢复入口
  W->>W: 创建 hook，挂起
  H->>G: 带 token 批准
  G->>G: 验身份、权限<br/>和 hash
  G->>W: resume，仅一次
  W->>W: 重放<br/>并继续执行
```

**面试官可能追问：**
- **"等待期间发布了新代码？"** 如果引擎把 run 固定在创建它的部署上，恢复仍重放旧代码；否则要给 workflow 版本化，否则重放会对不上；
- **"审批人期间被撤权了？"** 所以权限在恢复时再查一次，而不是只在发起时查；
- **"token 泄露了？"** 单靠 token 不能批准，攻击者还得通过身份和权限检查；token 也应有过期并一次性使用；
- **"超时之后审批人又点了批准？"** 对应的 plan 已过期，恢复入口拒绝，让发起人重新提交。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Workflow Concepts 文档 vercel.com/docs/workflows/concepts（Hook、FAQ）与 workflow-sdk.dev/docs/foundations/hooks；Temporal 对应关系为概念类比；2026-12-15 读

</details>
