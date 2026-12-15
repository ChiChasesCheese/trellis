---
id: aie-mcp-transport-auth
node: t04.mcp
type: qa
step: 3
tags: [实践]
---
## Q
**MCP · server 怎么对外提供：stdio 还是 streamable HTTP，远程要补哪些安全措施？**｜实践 · 必会

写好的 MCP server 要给本机的 Claude Code 用，也要给团队里别的人远程用。两种用法分别选什么传输方式？远程那种要多做什么？

## A
**先定义：** transport（传输层）是客户端和 server 交换 JSON-RPC 消息的通道。官方 SDK 支持的两种常用选择：

| | stdio | streamable HTTP |
|---|---|---|
| 怎么连 | 客户端启动 server 作为**子进程**，通过标准输入输出通信 | 客户端用 URL（如 `http://host:8000/mcp`）发 HTTP 请求 |
| 谁能访问 | 只有启动它的那个客户端 | 任何到达该端点的人 |
| 启动命令（示例） | `mcp.run(transport="stdio")` | `mcp run server.py --transport streamable-http`（`mcp` 命令行需要安装 `mcp[cli]`） |
| 适用 | 本机工具，如读本地文件、个人账号 | 团队共享、托管服务 |

**stdio 的坑：** 协议帧走标准输出，所以 server 里**不能 `print` 到 stdout**，一行调试输出就会破坏协议；日志写 stderr。

**远程（HTTP）必须补的三样：**
- **认证：** 端点一旦在网络上可达，任何人都能调用你的 tool。按 MCP 规范用 OAuth 授权，凭据按用户范围下发，server 用调用者的身份访问下游，而不是一个共享的万能令牌；
- **限流和配额：** 按调用者限制请求速率，写 tool 另设更严的限额，防止一个失控的 agent 循环把下游打挂；
- **来源校验：** 本机监听时只绑 `127.0.0.1`，并校验请求的 Host 与 Origin，防止网页通过 DNS rebinding 访问你本机的 server（SDK 有 transport security 设置）。

**以及对所有 server 都成立的：** 第三方 server 的 tool 描述是**不可信输入**（可能含注入指令），只接入可信来源并固定版本；写 tool 在描述里标明并要求幂等键；输出必须有界。

```mermaid
flowchart TD
  A["本机客户端"] -- "stdio 子进程" --> S["MCPServer"]
  B["团队成员的客户端"] -- "HTTPS + OAuth" --> G["网关：认证 / 限流"]
  G --> S
  S --> D["下游系统：按调用者身份访问"]
```

**选择规则：** 只有你一个人用、要访问本机资源，选 stdio，没有网络暴露面；需要多人共享或托管，选 streamable HTTP，并且把认证、限流、审计一起上，不要先开放再补。
