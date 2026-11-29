---
id: car-in-startup-options
node: t09.where-to-work
type: qa
step: 6
tags: [内幕]
---
## Q
**Startup options · 创业公司期权**｜内幕 · B

创业公司给你 40 万股期权，和 Big Tech 给你同样「账面价值」的 RSU，能当成一回事吗？

## A
**结论：** 不能。期权要你出现金和税才能变成股票，而且股票卖不掉；多数人最后没有行权。

**数字：** Carta 平台数据（页面打不开，数字来自搜索摘要，未逐字核对）：
- 2024 Q4，已 vest 且价内的期权授予中，员工实际行权的只有 32.2%，接近历史低位。
- 多数员工离职后只有 90 天行权。
- 可提前行权（early exercise，未 vest 就能买）的期权占比自 2010 年起一直约 15%。
- 2024 年 Carta 统计到 966 家创业公司关闭（2023 年 769 家，Carta 认为偏低）。
- SaaStr 转述 Carta：约一半的种子轮公司在 4 年内到 A 轮（二手）。

```mermaid
flowchart TD
  A["离职"] --> B["90 天内决定"]
  B --> C["付行权价"]
  C --> D["付 AMT 税"]
  D --> E["股票不能卖"]
```

**机制：** 风险全在员工身上；Big Tech 的 RSU 到手就是流动的股票，是两种完全不同的资产。

**怎么用：** 把期权按「行权成本 + AMT 税 + 流动性折扣」折算，只算已经有二级市场或近期并购的部分；必须问清离职后的行权窗口是不是 10 年。

**边界：** Carta 是卖产品的厂商，平台数据自选；没找到把期权期望值与 RSU 直接比较的研究。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：Carta，2024 Q4 平台数据；https://carta.com/data/linkedin-employees-not-exercising-equity-2024/

</details>
