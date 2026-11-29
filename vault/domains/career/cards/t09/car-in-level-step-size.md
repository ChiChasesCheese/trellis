---
id: car-in-level-step-size
node: t09.level-is-the-lever
type: qa
step: 1
tags: [内幕]
---
## Q
**Level · 一级的台阶**｜内幕 · B

手上有个 SWE offer，招聘人员说「base 和 RSU 都还能谈」。你应该把力气花在同一级里多要 5%，还是花在级别上？

## A
**结论：** 级别（level）决定总包的量级，相邻两级差 38% 到 46%，比同一级里能谈出来的差额大得多。

**数字：** Levels.fyi 2025 年终报告，美国软件工程师总包（TC）中位数，所有公司混合：

| 级别 | 中位 TC | 比低一档高 |
|---|---|---|
| Entry | $155,000 | — |
| Software Engineer | $226,000 | — |
| Senior | $312,587 | 1.38 倍 |
| Staff | $457,500 | 1.46 倍 |

倍数是相除所得（报告不写百分比）。2024 年 Senior $300,000，Staff $425,500。

```mermaid
flowchart TD
  A["offer 级别"] --> B["决定薪资带"]
  B --> C["带内谈判<br/>只动几个点"]
  A --> D["升一级<br/>+38% 到 +46%"]
```

**机制：** 薪资带（band）按级别划定，招聘人员只能在带内移动。级别定下后，谈的只是带内位置。

**怎么用：** 先弄清自己被评在哪一级，再谈数字；主要目标是「被评上一级」，不是同一级里多要 5%。

**边界：** 这是所有公司混合的中位数，不是单个大厂的级别表。Principal 级 2025 年中位反而降了 6.58%（$590,000 到 $551,151），高级别样本少、波动大。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：Levels.fyi 2025 年终报告，美国软件工程师自愿提交的数据；https://levels.fyi/2025/report.md

</details>
