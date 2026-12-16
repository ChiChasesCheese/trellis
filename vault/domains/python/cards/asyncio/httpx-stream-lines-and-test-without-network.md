---
id: httpx-stream-lines-and-test-without-network
node: asyncio.streams-protocols
type: qa
step: 11
---
## Q
**HTTP 客户端 · 流式读响应，以及怎样在没有网络的情况下测它**｜写法

调用一个会持续输出几分钟的接口（日志流、模型的流式回复），`resp = await c.get(url)` 然后 `resp.text` 会怎样？该怎么读？又怎样测"服务端把一帧切成两段发过来"这种情况？

## A
**要点。** `c.get()` 会把整个响应体读完才返回：流不结束它就不返回，几分钟里拿不到任何数据，响应也全部堆在内存里。流式读用 `client.stream()`（上下文管理器，进入时只收响应头），再迭代 `aiter_lines()` 或 `aiter_bytes()`，每到一块处理一块，退出时连接归还连接池。

```mermaid
sequenceDiagram
  participant C as 调用方
  participant H as client.stream
  participant S as 服务端
  C->>H: async with stream GET
  H->>S: 请求
  S-->>H: 响应头
  H-->>C: resp（还没读体）
  loop 每到一块
    S-->>H: 数据块
    H-->>C: aiter_lines 产出一行
  end
  C->>H: 退出 with，连接归还
```

```python
import asyncio, httpx

async def stream_lines(client, url):
    async with client.stream("GET", url) as resp:   # 只收到响应头就进入
        resp.raise_for_status()                      # 状态码先检查，再读体
        async for line in resp.aiter_lines():
            yield line

class Chunks(httpx.AsyncByteStream):                 # 模拟服务端分块发送
    def __init__(self, parts): self.parts = parts
    async def __aiter__(self):
        for p in self.parts: yield p

def handler(req):
    return httpx.Response(200, stream=Chunks([b"data: a", b"\n\ndata: b\n", b"\n"]))

async def main():
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as c:
        print([l async for l in stream_lines(c, "http://x/s")])
asyncio.run(main())
```

实际输出：

```
['data: a', '', 'data: b', '']
```

**为什么这样写。**

- **块边界和行边界无关**：上例里服务端把 `data: a\n\n` 切成 `data: a` 和 `\n\ndata: b\n`、`\n` 三块，`aiter_lines()` 在内部缓冲，保证你拿到的是完整行；`aiter_bytes()` 则原样给块，要自己缓冲：把块追加到缓冲区，只在帧分隔符处切，尾巴留给下一块。测试里手写 `Chunks` 把边界放在最难受的位置，就是在测这一层。
- **`raise_for_status()` 放在读体之前**：错误响应的体常是一段 JSON 错误信息，不是你期望的流，先检查才不会把它当数据解析；要读错误体就在流式响应上先 `await resp.aread()`。
- **读超时在这里变得有用**：流式时 `read` 超时是"两块数据之间最长静默"，正好可以检测流卡死；服务端发心跳（SSE 注释行）就是为了让它不误触发。总时长上限仍要自己套 `asyncio.timeout`。
- **提前退出也要收尾**：`async with client.stream(...)` 退出时关闭响应，循环里 `break` 不会泄漏；手动 `client.send(request, stream=True)` 则必须自己 `await resp.aclose()`。

**测试清单。** 分块边界在行中间；服务端先发完整行再断开（连接被对端关闭）；非 2xx 的流式响应；让 handler 在第二块之前 `raise httpx.ReadError("x", request=req)`，断言你的循环抛出自己的异常且连接被关闭。

<details class="pt" markdown="1"><summary>出处</summary>

HTTPX 文档：Async Support（Streaming Responses）、Quickstart（Streaming responses）、Transports（MockTransport）。https://www.python-httpx.org/async/ 、https://www.python-httpx.org/advanced/transports/（2026-12-15 读，httpx 0.28.1 上运行验证）

</details>
