---
id: car-rl-equifax-work-number
node: t10.overemployment
type: qa
step: 3
tags: [禁区]
---
## Q
**The Work Number · 雇主用工资数据对账**｜禁区 · 红线 · B

同事说「第二份工作的雇主和这边的雇主互相看不到，查不出来」。真的查不出来吗？

## A
**结论：** 查得出来。Equifax 2022 年自查，1,000 多名员工和合同工里找到 25 人有重叠的第二份工作，24 人被解雇。

**别人在干啥：** 2022-10 Business Insider 报道的数字：查了 1,000 多人，25 人重叠，24 人被解雇。CEO Begor 的话：「我们期望团队全力投入 EFX，只有一份工作。」

**公司怎么查：** Equifax 的做法：

- The Work Number（Equifax 自家产品，数据来自约 250 万家雇主和薪资处理方，每个发薪周期更新）
- VPN 使用量（周使用少于 13 小时的被标记）
- 与经理谈话
- 检查工作日是否「消失」
- 面试时发现有人在别的工作场所接入

```mermaid
flowchart TD
  A["薪资数据对账"] --> E["Equifax 自查"]
  B["VPN 周使用<13h"] --> E
  C["工作日消失"] --> E
  D["经理谈话"] --> E
  E --> G["25 人重叠<br/>24 人解雇"]
```

Equifax 现在把 Talent Report Employment Monitoring 作为产品卖给雇主：入职背调之后持续监测员工是否有别的雇主。局限：只覆盖愿意向 TWN 报送数据的雇主，小公司和合同工收入常常看不到；使用须符合 FCRA（美国公平信用报告法）并取得员工同意（Work Inform 版本）。另有一篇 2025 年博客的说法没有来源，不可信（D）。

**案例与后果：** 24 人被解雇，理由是违反行为准则和外部工作政策。

**正路：** 读公司的 outside employment policy，要披露的就披露；用同一份政策判断你的副业是否同行业、是否使用公司设备。

**边界：** 这是 Equifax 一家的自查，用的是它自己的产品；我没有找到谷歌、Meta 等大厂做过同样全员对账的报道（是「没找到」，不是「没有」）。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：Entrepreneur 2022-10-14（转述 Business Insider）；tech.co；Equifax 产品页；CFPB 对 The Work Number 的说明；https://www.entrepreneur.com/business-news/equifax-fires-24-workers-with-secret-second-jobs/437263 ；https://workforce.equifax.com/solutions/talent-report-work-inform ；https://consumerfinance.gov/consumer-tools/credit-reports-and-scores/consumer-reporting-companies/companies-list/work-number

</details>
