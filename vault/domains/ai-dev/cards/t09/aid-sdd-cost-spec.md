---
id: aid-sdd-cost-spec
node: t09.design-md-contracts-adr
type: qa
step: 4
tags: [追问]
---
## Q
**design · 成本 spec｜追问 · 必会**

spec 写了"每月 LLM 花费不超过 $100"。月底账单照样爆了。这条为什么是许愿？成本 spec 应该写成什么样？

## A
成本是**横切关注点**：管所有调用 LLM 的地方。只写一个月度上限，爆了之前它不告诉你任何事，爆了之后也不告诉你。要补三段：

```markdown
### 预算（分三层）
- 单次调用 < $0.02   # 超了立即记 warn，能抓到 retry 风暴
- 每日 < $5          # 比月度提前约 30 倍预警
- 每月 < $100
### 告警（按消耗比例，不写绝对数）
- 日消耗 80%  · Slack warn
- 日消耗 100% · Slack critical + 邮件
- 日消耗 120% · 停 pipeline
### 降级策略（自动执行）
- 80%–100%  · 切便宜模型
- 100%–120% · 跳过非关键 agent
- 120%+     · 停 pipeline，写 incident
```

**两个坑：** 告警按比例写，预算怎么调规则都不用改，"日花费超过 $4 告警"半年后没人记得出处；降级策略必须是代码能直接翻译的指令，"发 Slack 给 CTO"等他醒来钱已经烧完。

<details class="pt" markdown="1"><summary>出处</summary>

week2/advance/05-成本超标spec长什么样.md；week2/specs/cost-budget.md

</details>
