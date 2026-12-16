---
id: aie-sandbox-code-vs-tools
node: t04.agent-sandbox-execution-environment.code-vs-tools
type: qa
step: 1
tags: [实践]
---
## Q
**写代码还是调工具 · agent 分析大数据集时为什么写代码来跑，沙箱要给它什么**｜实践 · 必会

用户让 agent 分析一个一百万行的销售表："哪个地区的销售额最高，同比变化多少？"让模型逐行读，还是让它写代码？各自的取舍？

## A
**数据留在沙箱，只有答案回到模型；因为一百万行放不进上下文，模型也不该心算。** 算：每行 20 token，共 2,000 万 token，是 20 万 token 窗口的 100 倍；就算塞得下，也贵、慢，长上下文里中间内容利用率还下降。

```python
# 模型生成的代码，在沙箱里运行；数据文件在沙箱磁盘上
import duckdb
con = duckdb.connect()
rows = con.sql("""
    select region, round(sum(amount)) as total, count(*) as n
    from 'sales.parquet' group by 1 order by 2 desc
""").fetchall()
print(rows)          # 只有这几行汇总会进入模型上下文
```

- **窗口外完成过滤、连接、聚合：** 回到模型的是几行汇总，更省也更准（数字由程序算）。
- **更难被注入：** 不可信的原文大部分没进上下文，只有聚合结果进去。
- **多步计算可重跑、可复核：** 同比、分位数、join 用代码比模型逐步推可靠。

**Vercel 文档实例（大规模数据分析）：** MCP 服务器三个工具：`load_dataset`（下载进沙箱并载入 DuckDB，只返回结构、行数、文件大小）、`query_dataset`（只读 SQL，最多返回 500 行，默认 100）、`run_python`（标准输出最多 20,000 字符）。数据集在隔离的微虚拟机里，模型只看到截断后的结果。

**代价：需要安全的执行环境，沙箱要提供：**
- **数据访问：** 把数据放进沙箱（挂载、下载、只读），不给生产库写权限。
- **资源限制：** vCPU、内存、磁盘、超时，防一个写错的 `join` 吃光机器。
- **出口关闭：** 数据已在沙箱里，通常 deny-all（DNS 也不放），读到的数据发不出去；要装库就在可信阶段先装好。
- **输出上限：** 如 500 行、20,000 字符，防止把原始数据又打印回上下文。

**什么时候用工具而不是代码：** 单次定义清楚的动作（查订单状态、发消息）；有副作用、需要审批和审计的操作；凭据不应进入执行环境。反过来，大量数据聚合、多步精确计算、要组合很多小操作时写代码。

```mermaid
flowchart TD
  A["任务"] --> B{"数据量大，或要多步精确计算？"}
  B -- "否" --> T["调专用工具：可控、好审计"]
  B -- "是" --> C["模型写代码"]
  C --> S["沙箱：只读、限额"]
  S --> R["只返回聚合结果和截断后的输出"]
  R --> M["回到模型上下文"]
```

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 知识库《How to perform large-scale data analysis with Vercel Sandbox and MCP》vercel.com/kb/guide/large-scale-data-analysis-vercel-sandbox-mcp（三个工具及其返回上限；2026-12-15 读）；Vercel Sandbox 文档 Concepts 页。token 的估算（每行 20 个）为举例，不是实测。DuckDB 聚合示例已在 100 万行随机表上本机运行

</details>
