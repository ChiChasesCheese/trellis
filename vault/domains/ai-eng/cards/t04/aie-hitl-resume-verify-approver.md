---
id: aie-hitl-resume-verify-approver
node: t04.human-in-the-loop-approval-escalation
type: qa
step: 4
tags: [考点]
---
## Q
**Human-in-the-loop · hook 的 token 能不能当作"这个人批准了"的证明？恢复时要检查什么？**｜考点 · 必会

工作流用 token `draft-123` 等审批。某个请求带着这个 token 回来说"批准"。工作流该直接继续吗？

## A
**不能。token 只负责路由，不负责认证。** 谁拿到 token（泄露的链接、被转发的消息、猜到的值）谁就能投递一条"批准"。恢复前，在**你的恢复入口**（调用 `resume` 的代码）验证四件事：

- **身份：** 用登录态或签名过的回调，不用请求体里自称的名字。
- **权限：** 对着具体动作和资源查。能批准文案，不一定能批准改生产环境变量。
- **内容没变：** 审批人看的是计划 v1，执行的必须还是 v1。审批时对规范化的计划算 hash 随审批保存，恢复时与当前计划比较，不一致就拒绝并重新请求。
- **没过期、没用过：** 过期的不算；重复点击（Slack 双击、网络重试）要变成无操作，不能执行两次。

**审批记录与执行记录分开存：** 审批是"谁何时批准了哪份计划（hash）"，执行是"做了什么、结果如何"。分开后能看出"批准过但没执行"（超时、取消）和"执行了但没有审批"（有旁路）。

```python
import hashlib, json, time

def plan_hash(plan: dict) -> str:
    return hashlib.sha256(json.dumps(plan, sort_keys=True).encode()).hexdigest()

def authorize_resume(db, approval_id, plan_now, caller, can_approve) -> str:
    """返回 "resumed"（第一次有效使用）或 "already_used"（重复点击）；其他情况抛异常。"""
    approver, h, expires = db.execute(
        "select approver, plan_hash, expires from approvals where id=?", (approval_id,)).fetchone()
    if caller != approver or not can_approve(caller, plan_now):
        raise PermissionError("sender is not an authorized approver for this plan")
    if time.time() > expires:
        raise TimeoutError("approval expired; do not act")
    if h != plan_hash(plan_now):
        raise ValueError("plan changed since it was reviewed; ask again")
    cur = db.execute("update approvals set used=1 where id=? and used=0", (approval_id,))
    db.commit()
    return "resumed" if cur.rowcount == 1 else "already_used"   # 原子的 compare-and-set
```

**返回值：** `resumed` 才恢复并执行；`already_used` 回复"已处理"。"已用"标记必须是带条件的 `UPDATE ... WHERE used=0` 并检查 `rowcount`，先读后写会让两个并发点击都通过。

验证（sqlite 内存库）：审批后把 `target` 从 `project/web` 改成 `project/payments` 再恢复，抛 `ValueError`；换用户名恢复，抛 `PermissionError`；同一审批连点两次，返回 `resumed` 然后 `already_used`。

**常见漏洞：** 只在发起时查权限，恢复时不再查（审批人期间被撤权）；审批的是"描述"，执行的是模型之后重新生成的内容；token 当长期会话凭据。Slack 审批要用平台提供、会验证每次点击的组件，不要自拼只读 token 的回调。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Workflow Concepts 文档（FAQ "How do I pause a workflow for human approval?" 与 Hook 一节：token 只路由，需要验证审批人身份与对具体动作的权限，确认请求仍匹配其审阅版本，并把审批与执行分开记录；2026-12-15 读）

</details>
