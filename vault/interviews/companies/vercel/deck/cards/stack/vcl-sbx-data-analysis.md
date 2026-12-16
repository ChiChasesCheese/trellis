---
id: vcl-sbx-data-analysis
node: stack.sandbox
type: qa
step: 6
---
## Q
让 agent 分析一个几百万行的数据集时，为什么让它在 Sandbox 里写代码跑，而不是把数据贴进上下文？Vercel 的官方做法是什么？

## A
**原理：** 过滤、关联、聚合放在模型的上下文窗口之外做，几百万行永远不会变成 token。回到模型的只是很小的结果，更便宜，也更难成为注入载体（数据里的恶意文本不会被整块读进上下文）。

**Vercel 的指南：** 在 Next.js 里部署一个用 `mcp-handler` 做的 MCP server，三个工具，每次调用是一个 Vercel Function，让 Sandbox 执行命令并把输出返回给 MCP 客户端：

| 工具 | 沙箱里做什么 | 模型收到什么 |
|---|---|---|
| `load_dataset` | 下载文件，载入 DuckDB 表 | 表结构、行数、文件大小 |
| `query_dataset` | 对该表跑只读 DuckDB SQL | 最多 500 行（默认 100） |
| `run_python` | 跑带 DuckDB、pandas、PyArrow 的脚本 | 最多 20,000 字符的标准输出 |

- 数据集留在沙箱里，同一个 `datasetId` 重复用就不必再下载。
- 指南的示例是"一个可信的所有者共用一个 token 访问全部数据集"；共享服务还要做按数据集的授权，并且同一数据集的调用要按顺序执行。
- 套餐上限决定能装多大：Hobby 8 GB、Pro 16 GB、Enterprise 64 GB 内存，函数时长 300 / 800 / 800 秒（Pro 与 Enterprise 的 1800 秒是 beta）。

```mermaid
flowchart TD
  A["agent 调 MCP 工具"] --> B["Vercel Function"]
  B --> C["沙箱跑 SQL 或 Python"]
  C --> D["数据集留在沙箱"]
  C --> E["只返回截断结果"]
  E --> A
```

**同类思路：** Anthropic 的"用代码执行调用 MCP"示例把工具定义占用从 150,000 token 降到 2,000 token（Anthropic 的数字，不是 Vercel 的）；Vercel 自己的 d0 数据 agent 也把大部分工具换成一个 bash 加 SQL 执行。

**什么时候代码比工具好：** 数据大到放不进上下文、要做多步聚合、要用现成的库（DuckDB、pandas）。**什么时候别这么做：** 小结果、需要强授权的单个操作（用类型化工具，在服务端检查权限）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/kb/guide/large-scale-data-analysis-vercel-sandbox-mcp；https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools；https://www.anthropic.com/engineering/code-execution-with-mcp（2026-12-15 读）

</details>
