---
id: car-in-stock-price-swing
node: t09.vesting-money-dates
type: qa
step: 3
tags: [内幕]
---
## Q
**Grant price · 授予日股价**｜内幕 · C

同样写着「$400k 四年 RSU」的两份 offer，一份在股价低时授予，一份在高点授予。四年后差多少？

## A
**结论：** 授予日把美元换成股数，之后股价涨落全由员工承担，同一份 offer 的实际价值可以差几倍。

**数字：** Pragmatic Engineer（2026-08-20）记录的 Meta 股价：

| 时间 | 约价 |
|---|---|
| 2022 年 3 月、2023 年 3 月 | $200 |
| 2024 年 3 月 | $500 |
| 2025 年 3 月 | $580 |
| 近期 | $540 |

低价期授予的股票大幅升值，工龄长的人总包可高于同级新入职者；但后续 refresher 不够大，旧授予归属完后总包会下降。Google 的授予股数用授予前一个月平均价换算。Nvidia 公司公布的整体离职率：FY2025 2.5%，FY2026 3.7%（10-K），FY2024 报告 2.7%，对比半导体行业 17.7%。

**机制：** 股价涨得多的公司，在职员工被未归属的股票锁住；Nvidia 的低离职率常被归因于同一个机制（推测）。

**怎么用：**
1. 评估 offer 时，RSU 按授予日价格和你判断的合理价各算一遍。
2. 旧的低价授予还大部分未归属时，别轻易放弃：新授予按当前高价折算。
3. 离职率低的公司，换进去要付出没有股票红利的代价。

**边界：** 价格锁人的因果来自媒体，离职率是公司披露；FY2025 的 2.5% 已对照 FY2025 10-K 原文。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：Pragmatic Engineer 2026-08-20；Nvidia FY2026 10-K；Fortune 2024-08-27（引用 FY2024 可持续发展报告）；https://blog.pragmaticengineer.com/the-pulse-metas-self-inflicted-resignation-wave/ ；https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm ；https://fortune.com/2024/08/27/nvidia-employees-stress-pressure-work-place-stock-grants-wealth/

</details>
