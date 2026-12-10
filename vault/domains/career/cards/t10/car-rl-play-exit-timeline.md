---
id: car-rl-play-exit-timeline
node: t10.leaving-with-code-data-or-people
type: qa
step: 20
tags: [禁区]
---
## Q
**Resignation timing · 通知、最后工作日和 vest 日**｜禁区 · 灰色 · C

下个月有一次 RSU 要 vest，新公司想让你尽快入职。离职日期怎么定，才不白丢一笔？

## A
**结论：** 通知期、最后工作日和 vest 日期放在一起算，用自己的 grant 文件算，不听传闻。

**步骤：**
1. 在股权平台（Schwab、E*Trade、Morgan Stanley）下载每次 grant 的 vest 表，列出未来 6 个月的日期和数量；各公司归属频率（月、季、年）和 cliff 不同，以你的 grant 为准。
2. 争取新雇主起薪日比旧公司最后一个值得等的 vest 日晚几天（延期问法见 `car-rl-play-extension-request`）。
3. 美国雇佣一般是 at-will，两周是惯例不是法律；合同里写了通知期的以合同为准。
4. 加州 Labor Code §201、§202：被解雇时最终工资立即付清；主动辞职提前 72 小时通知者最后一天付清，不满 72 小时则 72 小时内付清（凭已知法条，没重新抓）。
5. 竞业：加州无效，他州可能有效，先看合同；联邦 FTC 规则在 Ryan v. FTC（2024）后被撤销，上诉状态没核（D）。
6. 带薪离岗（garden leave）：美国大厂少见，可以主动提议，别指望。

```mermaid
flowchart TD
  A["下载各 grant<br/>vest 表"] --> B["列未来 6 个月<br/>vest 日"]
  B --> C["定最后工作日<br/>在 vest 日后"]
  C --> D["新公司起薪日<br/>再晚几天"]
```

**依据：** Blind 上典型做法是把最后工作日放在下一个 vest 日之后；离职后一般不再归属（一般规则，以 grant 文件为准）。无公开案例，风险是错过一次 vest，金额取决于 grant。整条是一般了解，没核对具体页面。检查日期 2026-11-29。不是法律意见。

**越界：** 在职期间用公司资源替新公司招人或带走材料，见 `car-rl-play-ex-colleague-outreach`。

**边界：** FTC 规则现状和各家 RSU 离职后规则没核。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C（多数 D）：本仓库 `research/domains/career/redlines/wave2-playbooks.md` 第 13 条

</details>
