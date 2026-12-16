---
id: httpx-mock-transport-test-statuses-and-timeouts
node: asyncio.streams-protocols
type: qa
step: 12
---
## Q
**HTTP 客户端 · 用 MockTransport 测状态码映射、超时和断连，不碰真网络**｜写法

一个 httpx 封装要把 404、429、5xx、超时、连接被拒各映射成自己的异常。怎样不开 socket、不起假服务器、不真等，测到每一条分支？

## A
**要点。** `httpx.MockTransport` 接收一个 `request -> Response` 的函数，client 的所有请求都交给它。状态码分支由 handler 返回不同的 `Response`；超时和断连由 handler **直接抛出** httpx 的异常，因为它不会真的等，也就不会自己产生超时。

```mermaid
flowchart TD
  A["测试"] --> B["client + Mock 传输"]
  B --> C["handler 按路径分支"]
  C -->|"返回 Response"| D["状态码映射"]
  C -->|"抛 ReadTimeout"| E["超时映射"]
  C -->|"抛 ConnectError"| F["连接错误映射"]
```

```python
import asyncio, httpx

class Timeouts(Exception): ...
class Unreachable(Exception): ...

async def fetch(c, path):
    try:
        r = await c.get(path); r.raise_for_status(); return r.status_code
    except httpx.TimeoutException as e: raise Timeouts(type(e).__name__) from e      # 四种超时的共同父类
    except httpx.TransportError as e: raise Unreachable(type(e).__name__) from e     # 拒绝、DNS、断连
    except httpx.HTTPStatusError as e: raise ValueError(e.response.status_code) from e

def handler(req):
    if req.url.path == "/slow": raise httpx.ReadTimeout("no bytes", request=req)
    if req.url.path == "/down": raise httpx.ConnectError("refused", request=req)
    return httpx.Response(200 if req.url.path == "/ok" else 429, headers={"retry-after": "7"})

async def main():
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler), base_url="http://x") as c:
        for p in ("/ok", "/slow", "/down", "/limited"):
            try: print(p, await fetch(c, p))
            except Exception as e: print(p, type(e).__name__, e)
asyncio.run(main())
```

实际输出：

```
/ok 200
/slow Timeouts ReadTimeout
/down Unreachable ConnectError
/limited ValueError 429
```

- **`MockTransport` 不模拟时间**：给它 `timeout=0.05` 和一个睡 0.2 秒的 handler，请求照样成功（实测返回 200）。要测超时分支，handler 直接抛 `httpx.ReadTimeout("x", request=request)`。
- **`except` 顺序有讲究**：`TimeoutException` 是 `TransportError` 的子类（`HTTPError` > `RequestError` > `TransportError` > `TimeoutException`），所以代码里它排在前面；调换顺序，每个超时都会被当成 `Unreachable`。`HTTPStatusError` 在另一支上，只在拿到响应后由 `raise_for_status()` 产生。
- **断言发出去的请求**：handler 里把 `req.headers`、`req.url` 存进列表，测试结束断言路径、认证头、重试次数；这是"没有真网络也能测请求"的办法。
- **不要在 handler 里写逻辑**：几行按路径返回即可；handler 越聪明，测的越是 handler。

<details class="pt" markdown="1"><summary>出处</summary>

HTTPX 文档 Transports（MockTransport）与 Exceptions（TimeoutException、TransportError、HTTPStatusError 的层次）：https://www.python-httpx.org/advanced/transports/ 、https://www.python-httpx.org/exceptions/（2026-12-15 读，httpx 0.28.1 上运行验证）

</details>
