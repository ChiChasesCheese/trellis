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
**数字先算清：** 一百万行，每行按 20 个 token 估，就是 1,000,000 × 20 = 2,000 万 token。一个 20 万 token 的上下文窗口放不下它的 1/100（20,000,000 / 200,000 = 100 倍）。就算塞得进去，也贵、慢，而且模型在长上下文里对中间内容的利用率下降。

**让 agent 写代码：数据留在沙箱，只有答案回到模型。**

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

- **过滤、连接、聚合在上下文窗口之外完成：** 一百万行不会变成 token；回到模型的是几行汇总，既省 token，也更准（数字由程序算，不由模型"心算"）；
- **更不容易被注入：** 把原始数据贴进提示词，数据里的恶意指令就进入了模型的输入；只返回聚合结果，不可信的原文大部分根本没进上下文；
- **多步计算更准：** 同比、分位数、join 这类要精确的操作，用代码比让模型逐步推更可靠，也可以重复运行、保存和复核。

**Vercel 文档里的实例（大规模数据分析）：** MCP 服务器暴露三个工具：`load_dataset`（把文件下载进沙箱并载入 DuckDB，只返回结构、行数和文件大小）、`query_dataset`（只读 SQL，最多返回 500 行，默认 100）、`run_python`（返回最多 20,000 字符的标准输出）。数据集在一个隔离的微虚拟机里，模型只看到被截断的结果。

**代价：代码执行需要一个安全的执行环境，沙箱要提供：**
- **数据访问：** 把数据放进沙箱（挂载、下载、只读），不是让沙箱去访问生产库的写权限；
- **资源限制：** vCPU、内存、磁盘、超时，防止一个 `join` 写错就吃光机器；
- **不必要的出口一律关闭：** 数据已经在沙箱里，通常用 deny-all（连 DNS 也不放），读到的数据发不出去；需要装库时在可信阶段先装好；
- **输出上限：** 像上面的 500 行、20,000 字符，防止把原始数据又打印回上下文。

**什么时候不该写代码：**

| 用工具 | 用代码 |
|---|---|
| 单次、定义清楚的动作（查订单状态、发消息） | 大量数据的过滤、聚合 |
| 有副作用，需要审批和审计的操作 | 多步精确计算、数据变换 |
| 参数固定，调用方式不需要灵活组合 | 需要组合很多小操作，每个都做成工具不现实 |
| 凭据不应进入执行环境 | 结果需要重复运行和复核 |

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
