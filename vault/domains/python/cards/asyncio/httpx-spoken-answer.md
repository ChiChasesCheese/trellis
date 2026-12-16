---
id: httpx-spoken-answer
node: asyncio.streams-protocols
type: qa
step: 14
---
## Q
**HTTP 客户端 · 面试里被问"用 httpx 或 aiohttp 调一个 HTTP API，你配置什么、测试什么"，怎么答**｜面试

## A
**先讲生命周期，再讲超时，再讲错误，最后讲测试：**

1. **一个长生命周期的 client**（`httpx.AsyncClient` / `aiohttp.ClientSession`），用 `async with` 收尾。它持有连接池，复用 TCP/TLS 连接；每个请求新建一个会重复握手并且不限连接数。
2. **超时分阶段**：connect、read、write、pool 各设一个；read 是"两次收到数据之间的间隔"，不是总时长，所以总期限另套 `asyncio.timeout`。限制连接数（`Limits(max_connections=…)`），否则 1 万个并发会开出 1 万条连接。
3. **状态码在边界处映射**：`raise_for_status()` 之后转成自己的异常类（404 不重试、429 带 `Retry-After`、5xx 可重试），上层不依赖具体库。网络层异常（超时、连接被拒）也各映射一类。
4. **大响应或长响应用流**：`client.stream()` + `aiter_lines()`，每块处理一块，不把整个体读进内存，也不等流结束才看到第一条数据。
5. **认证从凭据提供者取**：用 `httpx.Auth` 子类在每个请求前取令牌，401 时刷新重发一次；密钥不写进代码，也不进日志。
6. **测试不碰真网络**：`httpx.MockTransport` 给一个 `request -> Response` 的函数；超时和断连通过 handler 抛 `httpx.ReadTimeout`、`ConnectError` 来模拟；断言发出的请求（路径、头、重试次数）和映射出的异常。

```mermaid
flowchart TD
  A["一个 client"] --> B["分阶段超时"]
  B --> C["状态码映射"]
  C --> D["长响应走流"]
  D --> E["认证每次取"]
  E --> F["MockTransport 测"]
```

**面试官可能追问：**

- **"`aiohttp` 和 `httpx` 有什么不同？"** 两者都是连接池加异步。aiohttp 的 `ClientTimeout` 有 `total`、`connect`、`sock_connect`、`sock_read`，所以总期限不用另套；httpx 同时提供同步和异步接口，API 与 `requests` 接近，`MockTransport` 内置。
- **"重试放在哪一层？"** 放在状态码映射之后：只对可重试的异常（5xx、429、超时）重试，带指数退避和抖动，有最大次数；写请求必须带幂等键，否则重试会重复执行。
- **"429 怎么处理？"** 优先用服务端给的 `Retry-After`，没有再用退避；同时降低并发上限，只重试不降并发会继续被限流。
- **"为什么不在测试里开一个本地假服务器？"** 可以，但慢、占端口、有竞态；`MockTransport` 在进程内直接返回响应，能精确构造"第二块数据之前断开"这类时序。

<details class="pt" markdown="1"><summary>出处</summary>

HTTPX 文档 Timeouts、Resource Limits、Transports；aiohttp 文档 Client Quickstart 的 Timeouts 一节（ClientTimeout 的 total / connect / sock_connect / sock_read）。https://www.python-httpx.org/ 、https://docs.aiohttp.org/en/stable/client_quickstart.html（2026-12-15 读）

</details>
