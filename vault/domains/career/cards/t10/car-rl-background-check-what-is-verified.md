---
id: car-rl-background-check-what-is-verified
node: t10.background-checks-titles
type: qa
step: 1
tags: [禁区]
---
## Q
**Employment verification · 背调到底查什么**｜禁区 · 灰色 · C

简历上有一段经历把起止月份写错了两个月，职称也写得比系统里的大一点。背调（HireRight、Sterling、Checkr 这类第三方公司）会发现吗？

## A
**结论：** 背调验证的主要是雇主、起止月份、职称、是否在职和学历；数据常来自 The Work Number（来自雇主工资系统数据的验证服务），所以大的职称夸大靠这条链被发现，几个月的误差是灰色。

**别人在干啥：** 没找到「多大比例的简历有水分」的可靠数据。Atlanta News First 与 Yahoo Finance（2026-02）报道一个案例：HireRight 报告先因姓名错误验证失败，改正后又标出简历上几处雇佣日期偏差超过六个月，一份六位数的 offer 被搁置。

**公司怎么查：**
- HireRight 支持页：雇佣验证通常经 The Work Number 取数；查不到时向你要工资单或 W-2。
- LeonStaff 博客（非权威）：The Work Number 返回官方职称、首末发薪日、在职状态，所以一个月内的偏差可能是发薪周期造成的。
- 律师页面（Jobcase）：前雇主常不更新数据，已离职的人可能显示为在职。
- 没找到 Big Tech 专属的背调流程文件，也没读到 Sterling 的具体说明。

```mermaid
flowchart TD
  A["简历日期职称"] --> B["背调公司"]
  B --> C["The Work Number"]
  C -->|一致| D["通过"]
  C -->|不一致| E["要工资单/W-2"]
  E --> F["人工复核"]
```

**案例与后果：** 见 `car-rl-resume-lie-cases`、`car-rl-background-check-errors`。FCRA（联邦的公平信用报告法）赋予你查看和争议报告的权利，雇主在作不利决定前应给你机会回应；FTC 公开评论记录过 HireRight 处理争议的积压。

**正路：**
1. 简历日期写到月份，与工资单一致。
2. 职称写公司系统里的官方职称，括号里写实际职责，例如「Software Engineer II（担任 tech lead）」。
3. 背调开始前告诉招聘人员「我的某段雇主已改名或被收购，系统里名字是 X」，避免「查无此雇主」。

**边界：** 灰色只指月份误差和职称措辞；编造雇主、学历、职称是红线。LeonStaff 与 Jobcase 是非权威页面。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：HireRight 支持页 https://support.hireright.com/en-US/articles/what-is-in-an-employment-verification ；Atlanta News First 2026-02-05 https://www.atlantanewsfirst.com/2026/02/05/single-mom-loses-six-figure-job-after-alleged-background-check-errors/ ；Yahoo Finance https://finance.yahoo.com/news/just-cried-screamed-single-mom-233000937.html ；Jobcase https://www.jobcase.com/questions/f5d33ef4-a7d7-47c3-a481-d155b4a3f444 ；LeonStaff https://leonstaff.com/blogs/hireright-background-check-employment-dates-off/ ；FTC 评论 https://www.ftc.gov/comment/3253

</details>
