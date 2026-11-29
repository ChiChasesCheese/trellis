---
id: car-in-amazon-level-before-first-call
node: t09.level-is-the-lever
type: qa
step: 5
tags: [内幕]
---
## Q
**Level ask · Amazon 什么时候争级别**｜内幕 · C

你介于 Amazon 的 L4 和 L5 之间。什么时候开口说目标级别才有用？

## A
**结论：** 面试开始之前。招聘人员邀请你参加第一轮之后、录音的电话面试之前问；到最后一步基本无法谈。

```mermaid
flowchart TD
  A["招聘人员邀请<br/>第一轮"] --> B["此时说目标级别"]
  B --> C["录音电话面试"]
  C --> D["debrief 定级"]
  D --> E["offer：级别<br/>基本不改"]
```

**数字：** levels.fyi 前 Amazon 招聘人员（2022-09-18 发布、2026-11-12 更新）：
- 级别取决于年限和面试表现；介于 L4 与 L5 之间的人，招聘人员通常按 L5 提交，但第一次面试弱可能变 L4。
- 面试之后上调级别「不到 1%」。
- 招聘人员在按级别设定的带宽内工作，基础薪资自 2022 年起上限 $350,000；与 Google 和 Facebook 不同，无法为竞争 offer 去财务团队争例外。
- sign-on 通常分两年付，第一年更多，是最灵活的杠杆；一次性发放的 sign-on 在第一年内离职要退还一部分。RSU 按 5/15/40/40 授予，文章引用的平均任期约 2 年。

**机制：** 薪酬带按级别固定，唯一随级别变的变量是你被放在哪个级别，而这个决定在 debrief 就做完了。Blind 摘要同向：外部直接拿 SDE III 很难、很少。

**怎么用：**
1. 第一通招聘人员电话里直接说目标级别，要求按该级别安排面试。
2. offer 阶段拿竞争 offer 去谈，主要空间是 sign-on，不是基础薪资。
3. 先读 offer 里 sign-on 的退还条款：一次性还是按月。

**边界：** 作者匿名，页面是 levels.fyi 的服务营销；「不到 1%」没有出处，读作「很少」；这页没写竞争 offer 的处理流程。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：levels.fyi「Insights from a Former Amazon Recruiter」（匿名前招聘人员）；https://www.levels.fyi/blog/amazon-salary-negotiation.html

</details>
