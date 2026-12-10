---
id: car-in-amazon-back-loaded
node: t09.vesting-money-dates
type: qa
step: 1
tags: [内幕]
---
## Q
**Back-loaded vesting · Amazon 后置归属**｜内幕 · C

Amazon offer 四年授予 $400k 的 RSU，你打算待两年。第一年真正能拿到多少股票？

## A
**结论：** Amazon 的 RSU 按 5/15/40/40 后置归属，$400k 授予第一年只归属 $20k；sign-on 是填前两年的洞，待约两年就走的人拿不到股票大头。

**数字：** 匿名前 Amazon 招聘人员：

| 年 | 归属比例 | $100,000 授予 |
|---|---|---|
| 1 | 5% | $5,000 |
| 2 | 15% | $15,000 |
| 3 | 40% | $40,000 |
| 4 | 40% | $40,000 |

sign-on 分前两年发放，第一年通常更大，可能一次性或按月发；一次性发放在第一年内离职要部分退回。作者称平均任期约两年，该设计让 Amazon 省钱（无出处）。

```mermaid
flowchart TD
  A["前两年 5%、15%"] --> B["靠 sign-on<br/>补现金"]
  C["后两年各 40%"] --> D["股票大头"]
  B --> D
```

**机制：** 前两年现金（基础加 sign-on）补不了股票，实际主薪在第 3、4 年；离开越早，吃到的股票越少。

**怎么用：** 比较 offer 时按「四年总包 ÷ 实际会待的年数」算，不要拿四年均值。打算两年内离开，就别接 Amazon 的股票大头；谈更大的 sign-on 和第三年之前归属的部分。

**边界：** 作者匿名。Levels.fyi 不同页面称 Amazon 将改为季度归属（该页未核实），以 offer letter 为准。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：Levels.fyi 博客，匿名前 Amazon 招聘人员；复核确认 5/15/40/40 与 $100,000 例子；https://www.levels.fyi/blog/amazon-salary-negotiation.html

</details>
