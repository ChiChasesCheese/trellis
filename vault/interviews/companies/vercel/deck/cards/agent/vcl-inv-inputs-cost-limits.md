---
id: vcl-inv-inputs-cost-limits
node: agent.investigations
type: qa
step: 2
---
## Q
Vercel Agent 调查时读什么、怎么给出结论？成本和数据限制（保留期、行数上限）会怎样影响它？

## A
**它读告警前后的日志和指标找模式；读得越多越贵（费用随读取量变），又受保留期和行数上限限制。**

**文档流程：** 查询告警前后的日志和指标，找模式，检查相关错误或异常，汇总发现。告警页同时显示异常高亮；控制台 Chat 还能调查失败部署、运行时错误、成本和性能问题。

**首发文章列出的输入：**
- **相关性：** 同时还有哪些指标变了？刚部署过吗？流量模式变了吗？
- **历史：** 以前出现过吗？当时怎么解决的？
- **依赖：** 上下游服务是否受影响，是不是级联故障？
- **变更归因：** 异常前有哪些代码或配置变更？
- 评估严重度和影响，问题已自行恢复要说出来；给出和根因绑定的具体下一步，不给通用 runbook。

**成本：** 服务商 token 原价加每百万 token $0.25，无免费额度。

**数据限制（平台文档数字，决定"能查多久以前"）：**

| 套餐 | 运行时日志保留 |
|---|---|
| Hobby | 1 小时 |
| Pro | 1 天 |
| Enterprise | 3 天 |
| Pro 或 Enterprise 加 Observability Plus | 30 天 |

- 运行时日志按请求分组，**每请求最多 256 行、每行最多 256 KB、总共最多 1 MB**，超出只能查到最近的。
- 静态请求只有命中缓存才进运行时日志，全量静态日志要用 Log Drains。
- CLI `vercel logs` 默认最近 30 分钟、最新 100 条，`--query` 过滤、`--since` 指定窗口。

**设计含义：** Pro 没开 Observability Plus 时，事故过去一天以上就没有日志可读，agent 必须明说"没有数据"，不能猜根因；请求日志被截断时看到的是最近的行，可能缺开头；读取量就是成本，所以先用指标定位窗口和路由，再取那一小段日志。

**公开资料没有的：** 调查具体有哪些工具、查询语言、日志怎么采样或过滤才塞进上下文、根因怎么排序、准确率；没有发布过评测数字。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/investigation；https://vercel.com/blog/vercel-agent-can-now-run-ai-investigations；https://vercel.com/docs/logs/runtime；https://vercel.com/docs/cli/logs；https://vercel.com/docs/agent/pricing（2026-12-15 读）

</details>
