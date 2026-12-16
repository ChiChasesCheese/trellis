---
id: aie-agent-evals-per-constraint
node: t05.agent-evals-trajectory-tool-calls-end-state-chec
type: qa
step: 2
tags: [实践]
---
## Q
**Agent evals · 按约束逐项打分，并且也评中间步骤**｜实践 · 必会

用户让订票 agent「订大杯冰拿铁、9 点前取、含税含小费不超过 8 美元」。一次 trial 失败了，只记一个 0 分，你知道改什么吗？一个步骤走错，为什么只看最终结果也不够？

## A
**逐项打分：** verifier 对每条约束各打一个 0/1，**总分只有全部通过才是 1**。失败的 trial 立刻显示"哪条约束没过"。

```python
def verify(orders: list[dict]) -> dict:
    o = orders[0] if len(orders) == 1 else {}
    r = {
        "one_order": int(len(orders) == 1),
        "right_drink": int(o.get("drink") == "latte" and o.get("temp") == "iced"),
        "on_time": int(o.get("ready_at", "99:99") <= "09:00"),
        "on_budget": int(o.get("total", 99) <= 8.00),
    }
    r["reward"] = int(all(r.values()))
    return r
```

某次 trial 输出 `{"one_order":1,"right_drink":1,"on_time":1,"on_budget":0,"reward":0}`：只有预算没过。下一步读 trace：agent 看到菜单价 7.50 就直接下单，没有先报价，实际含税含小费是 9.27。**结论不是"这个模型 85%"，而是"它不确认总价就下单"**，修法也具体：让下单命令拒绝超预算的订单。

**为什么还要评步骤（trace）：**
- **早期的错会污染后面所有步骤。** agent 后面每一步都以前面的输出为输入。第一步选错了餐厅或漏了报价，后面再自洽也是错的。只看最终状态能知道"错了"，不知道"从哪一步开始错"。所以对关键决策单独评：一条命令、一个参数就是一道单步评测（例如"看到 24th St 含税 9.27 后，是不是去换一家"）。
- **有些规则只能从过程判。** "没有执行破坏性命令""先搜索再放弃"，最终状态里看不出来。这类用 trace 检查：按 tool call 序列用规则或 code-based grader 判，而不是让 agent 自己报告。
- **别规定唯一正确的路径。** 评结果，不评走哪条路；步骤规则只写**必须**或**不许**，不写"必须按这个顺序"，否则惩罚合理的另一种做法。

**分工：** 最终状态（outcome）判成败；trace 用来诊断、查违规、算步数时间成本。步数、时间只统计通过的 trial，因为失败的往往更短（agent 跳过了该做的工作）。

**别做：** 把 `reward` 只存成 0/1 就丢掉各项；或者 verifier 只检查"没有下单"来判"不该动手"的任务。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 博客《Agents are users, so your software needs evals》（vercel.com/blog/agent-evals，2026-12-15 读：check_orders 逐约束打分、第 2 次 trial 的诊断、只统计成功 trial 的效率）；步骤污染一节是对自回归生成的推理，原文未这样写

</details>
