---
id: car-in-rsu-withholding-gap
node: t09.taxes-benefits
type: qa
step: 1
tags: [内幕]
---
## Q
**Supplemental withholding · RSU 预扣税的缺口**｜内幕 · A

RSU 归属那天，工资单上已经扣了税，股票也被卖掉一部分交了税。年底报税时还会补税吗？

## A
**结论：** 会。RSU 归属时联邦预扣是固定的 22%，高收入者真实的边际税率是 32%–37%，差额要自己补，否则四月补税。

**数字：**
- 联邦预扣：补充工资（supplemental wages，奖金、RSU 这类工资之外的收入）按 22%；当年补充工资超过 $100 万的部分按 37%（IRS Publication 15，2026 版）。
- RSU 按归属当天的市价算工资收入，加上本来的工资后落在 32% / 35% / 37% 档。
- 数量级：一家税务公司估算，$30 万 RSU 归属、真实税率 35%–37% 的人差 $4.5–7.5 万（D，只作数量级）。
- 免罚的安全港：当年税额的 90%，或上一年税额的 100%（上一年 AGI 超过 $150,000 时是 110%）；欠税少于 $1,000 也无罚款。

```mermaid
flowchart TD
  A["RSU 归属"] --> B["预扣 22%<br/>卖股交税"]
  B --> C["真实税率<br/>32%–37%"]
  C --> D["缺口"]
  D --> E["补扣 W-4"]
  D --> F["季度预缴"]
  D --> G["四月补税"]
```

**机制：** 公司用固定的补充工资率扣税（通常归属时自动卖掉一部分股票，叫 sell-to-cover），不看你全年的总收入。被低估的税到报税时才暴露。

**怎么用：**
1. 年初或每次归属后，算全年应税收入，估出缺口。
2. 三种补法：W-4 第 4(c) 项加每期固定扣款（预扣默认按每个缴款期均分，年底补扣不会被算成晚缴，这是默认规则）；1040-ES 季度预缴（2026 年第四期是 2027-01-15）；部分公司的股票平台可选更高的归属预扣率。
3. 先看是否已满足上一年税额的安全港：满足就只是现金流问题，没有罚款。

**边界：** 只讲联邦税，州的补充税率另算；股价跌到低于授予价时，预扣反而可能多于应缴。事实核对于 2026-11-29，不是税务或法律建议。

<details class="pt" markdown="1"><summary>出处</summary>

证据 A：IRS Publication 15（2026）、Publication 505（110% 与预扣均分）、预估税页；补救办法部分 B；税务公司估算为 D（247wallst 转述，2026-04）；https://www.irs.gov/publications/p15 ；https://www.irs.gov/publications/p505 ；https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes

</details>
