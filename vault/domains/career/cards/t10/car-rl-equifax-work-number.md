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
**结论：** 有些情况下查得出来。Equifax 2022 年自查，1,000 多名员工和合同工里找到 25 人有重叠的第二份工作，24 人被解雇。

**别人在干啥：** 2022-10 Business Insider 报道的数字：查了 1,000 多人（员工和合同工），按发薪周期重叠找到 25 人有副业，24 人被解雇（第 25 人的结局没有报道）。此前写的 CEO Begor 那句话，这次核对 tech.co 转述页面时没有找到，当作未证实。

**公司怎么查：** Equifax 的做法：

- The Work Number（Equifax 自家产品，数据来自约 250 万家雇主和薪资处理方，每个发薪周期更新）
- VPN 使用量：早先的整理里写「周使用少于 13 小时被标记」，这次抓到的 tech.co 报道没有这句，无法再次证实，请当 D 级；tech.co 引用的只有一位匿名员工对 Insider 的话
- 与经理谈话
- 检查工作日是否「消失」
- 面试时发现有人在别的工作场所接入

```mermaid
flowchart TD
  A["薪资数据对账"] --> E["Equifax 自查"]
  B["VPN 使用量<br/>未证实"] --> E
  C["工作日消失"] --> E
  D["经理谈话"] --> E
  E --> G["25 人重叠<br/>24 人解雇"]
```

**怎么运作：** 产品是 Talent Report Work Inform（Equifax 产品页）：对员工做「滚动的入职后筛查」，「自动化的定期报告」显示员工是否只在你的组织就业；页面说雇主需要 FCRA 下的正当商业需求和员工同意；页面没写触发规则、字段、频率。Equifax 2023-07-12 的博客建议雇主建立明确政策：定义过度就业，是否包括无薪工作；兼职审批流程；保密、知识产权、竞业和利益冲突；披露要求；工作时间内禁止副业。博客没有说检测原理，也没有覆盖率和准确率。数据怎么到 The Work Number 里，见 `car-rl-mech-work-number-data`。

Equifax 现在把 Talent Report Employment Monitoring 作为产品卖给雇主：入职背调之后持续监测员工是否有别的雇主。局限：只覆盖愿意向 TWN 报送数据的雇主，小公司和合同工收入常常看不到；使用须符合 FCRA（美国公平信用报告法）并取得员工同意（Work Inform 版本）。来源文件还提到一篇 2025 年博客的说法，没有来源，不可信（D），这里不采用。

**案例与后果：** 24 人被解雇，理由是违反行为准则和外部工作政策。

**正路：** 读公司的 outside employment policy，要披露的就披露；用同一份政策判断你的副业是否同行业、是否使用公司设备。

**边界：** 「VPN 阈值」与 CEO 引语未能再次证实；这是 Equifax 一家的自查，用的是它自己的产品；我没有找到谷歌、Meta 等大厂做过同样全员对账的报道（是「没找到」，不是「没有」）。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：tech.co 2022-10-17 https://tech.co/news/equifax-fires-overemployed-second-job ；Equifax 博客 2023-07-12 https://workforce.equifax.com/all-blogs/-/post/the-impact-of-overemployment-and-moonlighting-on-businesses-and-steps-to-help-arrive-at-a-strategy ；Entrepreneur 2022-10-14（转述 Business Insider）；tech.co；Equifax 产品页；CFPB 对 The Work Number 的说明；https://www.entrepreneur.com/business-news/equifax-fires-24-workers-with-secret-second-jobs/437263 ；https://workforce.equifax.com/solutions/talent-report-work-inform ；https://consumerfinance.gov/consumer-tools/credit-reports-and-scores/consumer-reporting-companies/companies-list/work-number

</details>
