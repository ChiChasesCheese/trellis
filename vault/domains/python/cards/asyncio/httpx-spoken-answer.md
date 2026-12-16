---
id: httpx-spoken-answer
node: asyncio.streams-protocols
type: qa
step: 14
---
## Q
**HTTP 客户端 · 面试里被问"用 httpx 或 aiohttp 调一个 HTTP API，你配置什么、测试什么"，怎么答**｜面试

## A
**一个复用的 client（连接池）、分阶段超时、边界处映射状态码、用 `MockTransport` 测而不碰真网络。**

1. **一个长生命周期的 client**（`httpx.AsyncClient` / `aiohttp.ClientSession`），`async with` 收尾；连接池复用 TCP/TLS 连接，每请求新建则重复握手、不限连接数。
2. **超时分阶段**：connect、read、write、pool 各设一个；read 是"两次收到数据之间的间隔"，不是总时长，总期限另套 `asyncio.timeout`。限制连接数（`Limits(max_connections=…)`），否则 1 万个并发开出 1 万条连接。
3. **状态码在边界映射**：`raise_for_status()` 后转成自己的异常类（404 不重试、429 带 `Retry-After`、5xx 可重试）；超时、连接被拒也各映射一类。
4. **大响应或长响应用流**：`client.stream()` + `aiter_lines()`，来一块处理一块，不整体读进内存。
5. **认证从凭据提供者取**：`httpx.Auth` 子类在每个请求前取令牌，401 刷新重发一次；密钥不进代码和日志。
6. **测试不碰真网络**：`httpx.MockTransport` 给一个 `request -> Response` 的函数；超时和断连由 handler 抛 `httpx.ReadTimeout`、`ConnectError` 模拟；断言发出的请求（路径、头、重试次数）和映射出的异常。

```mermaid
flowchart TD
  A["一个 client"] --> B["分阶段超时"]
  B --> C["状态码映射"]
  C --> D["长响应走流"]
  D --> E["认证每次取"]
  E --> F["MockTransport 测"]
```

**面试官可能追问：**

- **"`aiohttp` 和 `httpx` 有什么不同？"** 都是连接池加异步。aiohttp 的 `ClientTimeout` 有 `total`、`connect`、`sock_connect`、`sock_read`，总期限不用另套；httpx 同时有同步和异步接口，API 近 `requests`，`MockTransport` 内置。
- **"重试放哪一层？"** 状态码映射之后：只对可重试异常（5xx、429、超时）重试，指数退避加抖动，有最大次数；写请求必须带幂等键。
- **"429 怎么处理？"** 优先用服务端的 `Retry-After`，没有再退避；同时降并发上限，只重试不降并发会继续被限流。
- **"为什么测试不开本地假服务器？"** 可以，但慢、占端口、有竞态；`MockTransport` 在进程内返回响应，能精确构造"第二块数据之前断开"这类时序。

<details class="pt" markdown="1"><summary>出处</summary>

HTTPX 文档 Timeouts、Resource Limits、Transports；aiohttp 文档 Client Quickstart 的 Timeouts 一节（ClientTimeout 的 total / connect / sock_connect / sock_read）。https://www.python-httpx.org/ 、https://docs.aiohttp.org/en/stable/client_quickstart.html（2026-12-15 读）

</details>
