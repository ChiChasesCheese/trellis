---
id: aie-readonly-enforced
node: t06.excessive-agency-least-privilege
type: qa
step: 6
tags: [考点]
---
## Q
**Excessive agency · 检查文字会漏，没有权限才算只读**｜考点 · 必会

一个 agent 的每条 SQL 都包在 read only transaction 里，数据还是被写了。为什么？

## A
**一句话：** 事务由发送方开启，也能被同一段文本结束。一次能发多条语句时，攻击者先发 `COMMIT` 退出只读事务，后面的语句就不受限了。换成没有写权限的数据库角色，文本怎么写都写不进去。

**两个真实例子：** 它们都只检查了字符串，而真正执行的一方并不知道这次应该只读。
- Anthropic 仓库里的参考版 Postgres MCP server（2025-07-10 起弃用并归档）：把 SQL 包在只读事务里，却接受分号隔开的多条语句，先写 `COMMIT` 就能接着执行任意语句。
- Claude Code 曾自动放行 `echo`、`sort`、`sed` 这类"只读"命令，靠 blocklist（列出危险参数）拦截。研究者找到 8 种绕法，比如 `sort` 的 `--compress-program` 能启动 shell（CVE-2025-66032，v1.0.93 修复，改成 allowlist，只放行列出的）。

**做法：**

| 资源 | 强制只读的办法 |
|---|---|
| 数据库 | 只有 SELECT 权限的角色 |
| 代码目录 | 只读 mount |
| GitHub | token 只给 read |

命令 allowlist 可以留着防手滑，但不算安全边界。

**反方：** 受限权限的数据库用户在原文里也只算部分缓解：它挡得住写数据，但挡不住会话状态在连接池里串到下一个请求，还要配 prepared statement 和每次回收连接。只读也不等于无害：只读 mount 仍会露出 `.env` 和各种 token。

<details class="pt" markdown="1"><summary>出处</summary>

- https://securitylabs.datadoghq.com/articles/mcp-vulnerability-case-study-SQL-injection-in-the-postgresql-mcp-server.md
- https://flatt.tech/research/posts/pwning-claude-code-in-8-different-ways
- https://code.claude.com/docs/en/agent-sdk/secure-deployment.md
- https://supabase.com/blog/defense-in-depth-mcp

</details>
