---
id: aid-sdd-95-5-four-headings
node: t09.vibe-coding-sdd
type: qa
step: 2
tags: [实践]
---
## Q
**SDD · 先写四个标题｜实践 · 必会**

同事问你该选 OpenSpec（管 spec 生命周期的工具）还是 Spec-Kit（GitHub 的 spec 工具）。你今晚就想开始 SDD、不装任何工具，最少做什么？

## A
**95/5 原则：** 95% 的价值来自动手前先把需求想清楚、写成结构化文档交给 AI；工具只占 5%。工具研究两周、跑三次嫌麻烦就放弃，是把时间分反了。

**今晚就能做：** 建 `specs/<明天的功能>.md`，四个二级标题，每个填 3–5 条：

```markdown
# <功能名> · spec
  ## 要做什么      // 每条可验证
  ## 不做什么      // 红线，防 AI 自行扩展
  ## 边界 & 验收   // 性能、成本、容错，能执行
  ## 怎么验证      // 具体命令或测试步骤
```

明天写代码之前，先把它贴给 AI。

**什么时候再看工具：** 写 spec 写腻了，想让工具自动推进重复的一步。到那时问的是"它替我省掉哪一步"，不再是"哪个好"。

<details class="pt" markdown="1"><summary>出处</summary>

week1/advance/01-SDD的95-5原则.md；week1/specs/_template.md

</details>
