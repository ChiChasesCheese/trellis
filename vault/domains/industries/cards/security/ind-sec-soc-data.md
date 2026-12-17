---
id: ind-sec-soc-data
node: security.soc-data
type: qa
step: 1
---
## Q
为什么说 SOC 是数据问题？一条告警怎么来的？

## A
**海量遥测要经过归一化、去重、关联，才变成值得人看的一条事件；漏一条就是漏一次入侵。**

**采集 → 归一化 → 去重补全 → 关联 → 检测 → 响应**

| 步 | 做什么 |
|---|---|
| ingest | 终端、防火墙、云、身份日志 |
| normalize | 映射到统一 schema |
| dedup / enrich | 补资产、用户、威胁情报 |
| correlate | 多事件串成 incident |
| detect | 规则 + ML |
| respond | SOAR 剧本隔离主机、封号 |

**难点：** TB 级 / 天 · 延迟就是攻击窗口 · 误报多 → alert fatigue

**例：** Cortex XSIAM = SIEM + SOAR + XDR 共用一个数据湖。

**和支付对账同构：** 幂等摄入、schema 校验、去重、质量关卡。
