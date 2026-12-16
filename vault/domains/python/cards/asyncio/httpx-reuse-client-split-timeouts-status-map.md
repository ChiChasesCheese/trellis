---
id: httpx-reuse-client-split-timeouts-status-map
node: asyncio.streams-protocols
type: qa
step: 10
---
## Q
**HTTP 客户端 · 一个复用的 client、分阶段超时、状态码映射成自己的异常**｜写法

用 `httpx.AsyncClient`（Python 的异步 HTTP 库，`aiohttp` 同类）调一个 JSON API。每个请求里写 `async with httpx.AsyncClient() as c: await c.get(...)`，超时只写一个 `timeout=5`，拿到响应直接 `.json()`。这三处各会出什么事？该怎么配？

## A
**要点。** client 持有**连接池**（connection pool，复用已建立的 TCP/TLS 连接）：每次请求新建 client，等于每次都重做 DNS、TCP 握手和 TLS 握手，且连接数不受控。所以进程里建一个 client，用 `async with` 或 `aclose()` 收尾，请求都走它。超时按阶段分开，状态码在边界处映射成你自己的异常，上层逻辑不认识 `httpx`。

```mermaid
flowchart TD
  A["调用方"] --> B["Api：一个 client"]
  B --> C["连接池上限"]
  B --> D["分阶段超时"]
  B --> E["总期限"]
  C --> F["状态码映射"]
  D --> F
  E --> F
  F --> G["自己的异常类"]
```

```python
import asyncio, httpx

class ApiError(Exception): ...
class NotFound(ApiError): ...
class RateLimited(ApiError):
    def __init__(self, retry_after): super().__init__("429"); self.retry_after = retry_after
class Upstream(ApiError): ...
class ApiTimeout(ApiError): ...
class Unreachable(ApiError): ...

def map_status(resp: httpx.Response) -> httpx.Response:
    try:
        resp.raise_for_status()                    # 4xx/5xx → HTTPStatusError
    except httpx.HTTPStatusError as e:
        s = resp.status_code
        if s == 404: raise NotFound(resp.url.path) from e
        if s == 429: raise RateLimited(resp.headers.get("retry-after")) from e
        if s >= 500: raise Upstream(s) from e
        raise ApiError(s) from e
    return resp

class Api:
    def __init__(self, base_url, *, transport=None):
        self._c = httpx.AsyncClient(
            base_url=base_url, transport=transport,
            timeout=httpx.Timeout(10.0, connect=3.0, pool=2.0),   # 默认 10 秒，连接 3、等池 2
            limits=httpx.Limits(max_connections=20, max_keepalive_connections=10))
    async def __aenter__(self): return self
    async def __aexit__(self, *a): await self._c.aclose()
    async def get_json(self, path):
        try:
            async with asyncio.timeout(15):        # 总期限：httpx 的超时都是单阶段，没有"总共"
                return map_status(await self._c.get(path)).json()
        except (httpx.TimeoutException, TimeoutError) as e: raise ApiTimeout(path) from e   # 先于 TransportError
        except httpx.TransportError as e: raise Unreachable(type(e).__name__) from e
        except ValueError as e: raise Upstream("200 but body is not JSON") from e
```

**为什么这样配。**

- **四个超时各管一段**：`connect` 等 TCP 连上，`read` 等**下一块数据**到达，`write` 等发出一块数据，`pool` 等连接池空出一个连接。`read=10` 的意思是"两次收到数据之间最多隔 10 秒"，不是整个响应 10 秒：一个每 9 秒滴一个字节的服务器永远不会触发它，所以要总期限就在外面套 `asyncio.timeout`。
- **`pool` 超时是并发过载的信号**：`max_connections=20` 时第 21 个并发请求在池里排队，等不到就抛 `PoolTimeout`。它和服务端慢是两回事，处理方式也不同（降并发，而不是重试）。
- **状态码映射的价值**：429 带 `Retry-After`，重试逻辑需要这个数；404 不该重试；5xx 可以重试。放在一个函数里，调用方只写 `except RateLimited`。
- **网络层异常也要映射**：`TimeoutException`（四种超时的父类）是 `TransportError` 的子类，必须先捕获；连接被拒、DNS 失败、断连落到 `TransportError`；200 但不是 JSON 的体，`.json()` 抛 `ValueError`。`follow_redirects` 默认关闭，3xx 会变成 `ApiError(302)`，要跟随就显式打开。

<details class="pt" markdown="1"><summary>出处</summary>

HTTPX 文档：Async Support、Timeouts、Resource Limits、Exceptions、Transports（MockTransport）。https://www.python-httpx.org/advanced/timeouts/ 、https://www.python-httpx.org/advanced/resource-limits/ 、https://www.python-httpx.org/advanced/transports/ 、https://www.python-httpx.org/exceptions/（2026-12-15 读，httpx 0.28.1 上运行验证）

</details>
