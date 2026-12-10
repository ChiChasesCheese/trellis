---
id: car-in-mega-backdoor-roth
node: t09.taxes-benefits
type: qa
step: 5
tags: [内幕]
---
## Q
**Mega backdoor Roth · 超额 Roth 通道**｜内幕 · C

收入高、普通 Roth IRA 已经用满。听说 Big Tech 的 401(k) 能一年多存几万进 Roth（税后存入、增值免税的账户）。哪几家行？

## A
**结论：** 多篇理财文章称 Google、Meta、Microsoft 的计划同时允许税后缴费和计划内转成 Roth；Amazon 允许但比例有上限；Apple、Nvidia 没有可靠来源。公司计划是否支持只是转述（C），限额是 IRS 已核的数字。

**数字：**
- 2026 年总额度（415(c)）$72,000，员工延期（402(g)）$24,500（IRS Notice 2025-67）。
- 可用空间 = $72,000 − $24,500 − 雇主匹配。算例：匹配约 $12,250 时，约 $35,250。
- Amazon：税后缴费上限由计划设定，2021 年是底薪的 10%，现值要在 Fidelity NetBenefits 查；论坛帖称 2022 年起可到 90%（D）。
- 2027 年总额度 $75,000 只见 levels.fyi，IRS 页面未读到。

```mermaid
flowchart TD
  A["税后缴费<br/>进 401(k)"] --> B["计划内转 Roth"]
  B --> C["增值免税"]
  A --> D["没转：增值<br/>按应税处理"]
```

**机制：** 税后缴费不抵税，转进 Roth 后增值免税；匹配也占用同一个 $72,000 总额度。

**怎么用：** 入职第一周在 NetBenefits 查三件事：是否允许税后缴费、是否允许计划内转换或在职提取、转换是否自动。不自动就每次手动转，否则收益按应税处理。需要 RSU 现金流足够才有意义。

**边界：** 税后缴费要通过计划的 ACP 测试（雇主对高薪者的缴费公平测试），高薪者可能被限制。事实核对于 2026-11-29，不是税务或法律建议。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：公司计划支持来自理财文章（Yahoo、247wallst，2026）与 levels.fyi Amazon 页；限额 A，IRS Notice 2025-67；https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500 ；https://levels.fyi/blog/amazon-401k-match.html

</details>
