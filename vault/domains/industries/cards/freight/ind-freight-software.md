---
id: ind-freight-software
node: freight.software
type: qa
step: 1
---
## Q
货运里软件解决哪几件事？AI agent 接手了哪些？

## A
**数据散在邮件、PDF、EDI 里，例外是常态；软件把它变成结构化数据，agent 开始接手读、报、订。**

| 系统 | 做什么 |
|---|---|
| 运价管理 | 海量协议价按版本存取 |
| 报价、自助订舱 | 客户不找销售直接下单 |
| 在途可视 | 汇总里程碑，判断延误 |
| 单据、报关 | 提单、发票、HTS 归类 |
| 对账开票 | 船公司账单 ↔ 客户账单 |
| WMS | 收货 → 上架 → 库存 → 拣货打包 → 出库 |

**agent 接手（Flexport 公开的）：** 读订舱邮件报价或下单 · 运价表转客户模板 · 读改船邮件更新货件 · 审历史报关找错和退税

**MCP：** 客户自己的 agent 按协议价订舱；异常转人工。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://www.flexport.com/technology/flexport-ai/（2026-12-16 读）；https://freightwaves.com/news/flexport-mcp-server-ai-agents-freight-booking

</details>
