---
id: aid-sdd-urgent-bug
node: t09.sdd-tdd
type: qa
step: 1
tags: [实践]
---
## Q
**SDD 的边界 · 紧急 bug｜实践 · 必会**

线上炸了，老板在群里 @ 你。还要按 spec 流程走吗？

## A
**看修复期多长：**

| 预计修复 | 做法 |
|---|---|
| ≤ 30 分钟 | 直接改，事后补 spec |
| > 30 分钟 | 先花 10 分钟写**最小 spec** |

紧急 bug 真正拖时间的不是"修"，而是修错地方、引入新 bug、修到一半发现根因不对。作者的判断：10 分钟的 spec 就是防这三件事。

**最小 spec 只问三件事：**

1. 现象：日志、用户报告、监控指标各是什么
2. 范围：哪些用户、功能、版本受影响
3. 验证：修好后用什么步骤确认，不是"应该没问题了吧"

**30-60-30 的一小时：**

```mermaid
flowchart TD
  A["10 分钟 三问"] --> B["30–40 分钟 改代码"]
  B --> C["10–20 分钟 部署 + 回填"]
```

最后回填的完整 spec 才是这次 incident 留下的资产：三个月后类似 bug 再来，答案在手上。

**例外：纯配置改动**（环境变量、翻转 feature flag、回滚版本）是运维动作，不写 spec。但要写一份 incident report 放 `knowledge/incidents/`。

<details class="pt" markdown="1"><summary>出处</summary>

week1/advance/06-SDD遇到紧急bug怎么办.md

</details>
