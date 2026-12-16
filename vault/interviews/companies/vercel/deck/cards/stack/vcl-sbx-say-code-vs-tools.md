---
id: vcl-sbx-say-code-vs-tools
node: stack.sandbox
type: qa
step: 10
---
## Q
面试里被问"什么时候让 agent 写代码执行，而不是调工具，比如分析一个大数据集"，怎么答？

## A
**口述顺序：**
1. 代码能在上下文之外过滤、关联、聚合，几百万行不会变成 token。
2. 回到模型的只是小结果：更便宜，也更难成为注入载体。
3. 前提：有隔离的沙箱、受限的数据访问、资源上限，没必要的出站流量要关掉。
4. Anthropic 的"用代码执行调用 MCP"示例：把工具定义当成文件树按需读，定义占用从 150,000 token 降到 2,000 token。
5. Vercel 的做法：官方指南用 Sandbox 加 MCP server，数据集留在沙箱里的 DuckDB，工具只返回截断后的结果（查询最多 500 行，Python 输出最多 20,000 字符）。
6. 取舍：模型要写对代码，调试比单个工具调用难；对需要严格授权的单个操作仍应使用类型化工具。

**追问与一句话回答：**
- **模型写的 SQL 有风险吗？** 只读事务、超时、资源上限；数据集不含写权限的凭据。
- **结果太大怎么办？** 在工具层截断并告诉模型被截断了，让它自己收窄查询。
- **和 RAG 的关系？** 结构化大数据靠查询，不靠向量检索；向量适合语义相似的非结构化文本。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/kb/guide/large-scale-data-analysis-vercel-sandbox-mcp；https://www.anthropic.com/engineering/code-execution-with-mcp（2026-12-15 读）

</details>
