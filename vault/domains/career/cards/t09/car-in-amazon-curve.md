---
id: car-in-amazon-curve
node: t09.rating-distributions
type: qa
step: 5
tags: [内幕]
---
## Q
**Overall Value · Amazon 的曲线**｜内幕 · B

你的经理带 60 人。Amazon 的打分是怎么算出来的？经理要不要让团队的分数贴合一条曲线？

## A
**结论：** 超过 50 人的团队，经理被建议按曲线分配：约 20% 顶档、约 5% 最低档，并在同一个工具里调整分数让团队贴合曲线。

**数字：** 2021 年内部文件。
- 总评叫整体价值（Overall Value，OV），由 7 档的岗位职责表现和 4 档的潜力两项合成（报道称 28 分制，正是 7×4 的组合数，不是相加）。
- 工具 Ivy 同时显示团队是否贴合曲线。
- 一名前经理说自己为了凑足最低档而调低分数；AWS 一位总监说经理不会因不贴合而受罚，但缺少防止压低好员工评分的检查。
- 2025 年新体系：绩效、潜力和对领导力原则（Leadership Principles，LP）的体现合成 OV，影响调薪、晋升和是否进 PIP（performance improvement plan，绩效改进计划）；五档有固定比例（未公开百分比），最高 LP 等级「role model」限 5% 员工。

```mermaid
flowchart TD
  A["绩效 + 潜力<br/>+ LP 体现"] --> B["Overall Value"]
  B --> C["调薪"]
  B --> D["晋升"]
  B --> E["是否进 PIP"]
```

**机制：** OV 是调薪、晋升、淘汰三件事共用的一个数；曲线让你的分数部分取决于同一经理手下的其他人。

**怎么用：**
- 每年先弄清经理手下的「同组」是谁、有没有人明显比你强。
- LP 评分要用具体的领导力原则语言写成证据，它是 OV 的固定输入。

**边界：** 曲线数字是 2021 年文件，2025 年体系的比例没有公开。Amazon 公开说「We do not stack rank」，并称部分文件不是中央 HR 所做、术语过时。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：Seattle Times 2021 年报道的内部文件，ADN 转载 https://www.adn.com/nation-world/2021/06/22/internal-amazon-documents-shed-light-on-how-company-pressures-out-6-of-office-workers-each-year/ ；Fortune 2025-07-03 https://fortune.com/2025/07/03/amazons-new-performance-review-system

</details>
