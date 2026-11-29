---
id: car-rl-mech-work-number-data
node: t10.background-checks-titles
type: qa
step: 30
tags: [禁区]
---
## Q
**The Work Number · 它怎么拿到你的数据，你能看到什么**｜禁区 · 灰色 · B／C

新雇主的背调说要走 The Work Number。它的数据从哪来，我自己能不能提前看到上面写的是什么？

## A
**结论：** 数据由雇主和薪资处理方按发薪周期报送，验证方实时取数；个人可以免费要报告、看到谁查过自己、争议错误，也能冻结。

**别人在干啥：** 对象是被验证的员工。

**怎么运作：**

```mermaid
flowchart TD
  A["雇主和薪资<br/>处理方报送"] --> B["The Work Number"]
  B --> C["验证方实时取数"]
  B --> D["你可免费要报告"]
  D --> E["争议和冻结"]
```

- Equifax 页面：「4.88M+ 雇主直接提供数据」，规格是实时。另一处材料说有 1.46 亿条活跃雇佣记录、250 万以上雇主（搜索摘要）；2022 年 Business Insider 报道的是约 1.05 亿工人。口径不同，无法判断哪个是现行数字。
- 覆盖缺口：只有愿意报送的雇主；合同工（1099）收入常看不到，这是二手博客的说法，没有独立证实（D）。

**公司怎么查：** 验证方（背调公司或雇主）向 The Work Number 取雇主名、任期、职称、税前总收入（字段见 `car-rl-background-check-what-is-verified`）；取不到再向你要工资单或 W-2。

**你的权利（CFPB 公司名单页，最后修改 2025-01-30）：** 个人可通过网站或电话申请免费报告；要求提供免费年度报告的公司须在收到请求后 15 天内提供；可以向 The Work Number 和数据提供方争议；公司会应请求冻结你的消费者报告。Equifax 说员工可在 employees.theworknumber.com 随时看自己的「Employment Data Report」，里面含每次验证请求的记录（谁查了你的数据，只见搜索摘要）。

**案例与后果：** 同一个数据库被 Equifax 用来对账自家员工，见 `car-rl-equifax-work-number`。

**正路：** 想知道新雇主会看到什么，背调前自己申请一份报告，核对雇主名、起止月、职称；发现错误按 `car-rl-mech-fcra-process` 的流程争议，并同时通知前雇主的 HR 改源数据，否则会反复出现。

**边界：** CFPB 是 B；产品页数字是厂商口径（C）；搜索摘要部分没读到原文。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B（CFPB）／C（Equifax 产品页）：CFPB https://consumerfinance.gov/consumer-tools/credit-reports-and-scores/consumer-reporting-companies/companies-list/work-number ；Equifax https://theworknumber.com/solutions/industries/pre-employment-verification ；Business Insider 经 tech.co 转述 https://tech.co/news/equifax-fires-overemployed-second-job

</details>
