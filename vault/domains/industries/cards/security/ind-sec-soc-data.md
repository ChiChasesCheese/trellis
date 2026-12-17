---
id: ind-sec-soc-data
node: security.soc-data
type: qa
step: 1
---
## Q
为什么说安全运营（SOC）本质上是数据问题？一条告警是怎么产生的？

## A
**SOC 每天吞下海量遥测数据，经过归一化、去重、关联才变成一条值得人看的事件；漏一条是漏掉入侵，误报太多分析师就会麻木。**

**管线：**
1. **采集（ingest）：** 终端、防火墙、云日志、身份系统的事件；
2. **归一化（normalize）：** 不同来源映射到统一 schema；
3. **去重和补全（dedup / enrich）：** 补上资产、用户、威胁情报；
4. **关联（correlate）：** 多条事件串成一个事件单（incident）；
5. **检测（detect）：** 规则加机器学习；
6. **响应（respond）：** SOAR 剧本自动隔离主机、封账号。

**难点：**
- 量大：每天 TB 级；
- 要快：检测延迟就是攻击者的窗口；
- **误报（false positive）：** 告警太多，分析师就会忽略（alert fatigue）。

**例子：** Palo Alto Networks 的 **Cortex XSIAM** 把 SIEM、SOAR、XDR 放在同一个数据湖上，用 AI 做关联和自动响应。

**和支付对账的共同点：**
- 幂等摄入；
- schema 校验；
- 去重；
- 质量关卡；
- 坏数据不能拖垮整批。
