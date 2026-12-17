---
id: ind-freight-software
node: freight.software
type: qa
step: 1
---
## Q
货运里软件主要解决哪几件事？为什么难？AI agent 现在接手了哪些活？

## A
**货运的数据散在邮件、PDF 和 EDI 里，参与方多、例外多；软件把它们收成结构化数据，AI agent 开始接手读邮件、报价和订舱。**

**几类核心系统：**
- **运价管理：** 成千上万条协议价按版本存储和查找；
- **报价与自助订舱：** 客户在线看价、下单，不用找销售；
- **在途可视（visibility）：** 汇总船公司和港口的里程碑事件，判断延误；
- **单据与报关自动化：** 提单、商业发票、HTS 归类；
- **对账与开票：** 船公司账单和客户账单逐项核对；
- **仓储管理（WMS）：** 收货 → 上架 → 库存 → 拣货、打包 → 出库。

**为什么难：**
- 来源格式杂：邮件、PDF、Excel、EDI；
- 状态常常延迟或者错；
- 例外是常态：改船、甩柜、清关查验。

**AI agent 接手的活（以 Flexport 公开的为例）：**
- 读订舱邮件，回报价或直接订舱；
- 把船公司的运价表转成客户要的模板；
- 读船公司的改船邮件，更新货件；
- 审查历史报关记录，找错误和可退的税。

**MCP：**
- 让客户**自己的** AI agent 直接查货、按协议价订舱；
- 异常转人工处理。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://www.flexport.com/technology/flexport-ai/（2026-12-16 读）；https://freightwaves.com/news/flexport-mcp-server-ai-agents-freight-booking

</details>
