---
id: aiq-standard-tool-interface
node: t04.tool-use-mcp
type: qa
step: 2
tags: [面试题, aiei::4.17]
---
## Q
**标准化工具接口 · MCP**｜面试题 · 必会

为什么 agent 系统需要标准化的工具接口？MCP 是什么，它和 function calling 的关系是什么？

## A
**一句话：** 没有标准，每个模型厂商和每个工具各有一套调用格式、认证、错误处理，M 个 agent 接 N 个工具要写 M × N 份胶水代码。标准接口把它降到 M + N：工具描述一次，所有 agent 都能发现和调用。MCP（Model Context Protocol）就是这样一个协议。

```mermaid
flowchart TD
  H[Host 应用] --> C1[Client A]
  H --> C2[Client B]
  C1 --> S1[Server GitHub]
  C2 --> S2[Server 数据库]
```

| 角色 | 职责 |
|---|---|
| Host | 用户交互的应用，里面跑模型 |
| Client | Host 内的协议适配器，一个 client 连一个 server |
| Server | 暴露工具，并在被调用时执行 |

消息用 JSON-RPC 2.0 传输；标准传输有两种：stdio（host 把 server 当子进程启动，走标准输入输出，用于本地）和 Streamable HTTP（单一 HTTP endpoint，用 POST 发消息，响应可以是 JSON 或 SSE 流，用于远程；它取代了更早的 HTTP+SSE 传输）。除了 tools，协议还有 resources（可读的数据）和 prompts（可复用的提示模板）。

**和 function calling 的关系：** function calling 是**模型层**的机制：模型输出「要调哪个函数、什么参数」。MCP 是**集成层**的协议：规定工具怎么被暴露、发现、连接和执行。二者互补：模型用 function calling 表达意图，host 通过 MCP 把它送到对应的 server。

**Staff 层：**
- 标准化带来的收益不止少写代码：能统一做权限策略、审计日志、限流、可观测，因为所有调用走同一条路。
- 风险也被集中放大：tool description 是进入 context 的文本，恶意或被篡改的 server 可以在描述里藏指令（tool poisoning）；同一个 host 里连的第三方 server 越多，攻击面越大。只连可信来源，锁定版本，描述变更要复核。
- server 的权限按最小权限发放，不要把一个全能 token 交给整个 host。
