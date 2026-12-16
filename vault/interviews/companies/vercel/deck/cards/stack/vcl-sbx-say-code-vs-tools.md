---
id: vcl-sbx-say-code-vs-tools
node: stack.sandbox
type: qa
step: 10
---
## Q
面试里被问"什么时候让 agent 写代码执行，而不是调工具，比如分析一个大数据集"，怎么答？

## A
**数据大到放不进上下文、要多步聚合时，让 agent 在沙箱里写代码跑；需要严格授权的单个操作仍用类型化工具。**
1. 代码在上下文之外过滤、关联、聚合，几百万行不变成 token；回到模型的只是小结果：更便宜，也更难成为注入载体。
2. 前提：隔离的沙箱、受限的数据访问、资源上限，关掉不必要的出站流量。
3. Anthropic 的"用代码执行调用 MCP"示例：工具定义当文件树按需读，占用从 150,000 token 降到 2,000 token。
4. Vercel 官方指南：Sandbox 加 MCP server，数据集留在沙箱的 DuckDB，工具只返回截断结果（查询最多 500 行，Python 输出最多 20,000 字符）。
5. 取舍：模型要写对代码，调试比单个工具调用难。

**追问：**
- **模型写的 SQL 有风险吗？** 只读事务、超时、资源上限；数据集不含写权限凭据。
- **结果太大？** 工具层截断并告诉模型，让它收窄查询。
- **和 RAG？** 结构化大数据靠查询；向量检索适合语义相似的非结构化文本。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/kb/guide/large-scale-data-analysis-vercel-sandbox-mcp；https://www.anthropic.com/engineering/code-execution-with-mcp（2026-12-15 读）

</details>
