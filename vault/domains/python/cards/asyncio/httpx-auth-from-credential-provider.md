---
id: httpx-auth-from-credential-provider
node: asyncio.streams-protocols
type: qa
step: 13
---
## Q
**HTTP 客户端 · 认证头从凭据提供者取，不写死**｜写法

把 `headers={"Authorization": "Bearer sk-abc"}` 写进 client 构造，上线后令牌 1 小时过期、还要轮换。写死的做法有哪些毛病？怎样让每个请求带上当前有效的令牌，并且在 401 时刷新一次？怎么测？

## A
**要点。** 构造 client 时传的 `headers` 是一次性快照：令牌过期后所有请求都 401，且密钥出现在代码、日志和 `repr(client)` 附近。把"取令牌"做成一个**可调用对象**（credential provider，每次调用返回当前有效值），用 `httpx.Auth` 子类在**每个请求发出前**取一次，收到 401 再强制刷新并重发一次。

```mermaid
sequenceDiagram
  autonumber
  participant A as 调用方
  participant U as Bearer
  participant S as 服务端
  A->>U: 请求
  U->>S: 带当前令牌
  S-->>U: 401
  U->>S: 刷新令牌，重发一次
  S-->>A: 200
```

```python
import asyncio, httpx

class Bearer(httpx.Auth):
    def __init__(self, provider):            # provider(refresh=False) -> str
        self.provider = provider
    def auth_flow(self, request):
        request.headers["Authorization"] = f"Bearer {self.provider()}"
        response = yield request
        if response.status_code == 401:       # 令牌过期：刷新后只重发一次
            request.headers["Authorization"] = f"Bearer {self.provider(refresh=True)}"
            yield request

tokens = iter(["old", "new"])
def provider(refresh=False): return next(tokens)   # 测试里的假提供者：按顺序给令牌

seen = []
def handler(req):
    seen.append(req.headers["authorization"])
    return httpx.Response(401 if seen[-1] == "Bearer old" else 200)

async def main():
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler),
                                 auth=Bearer(provider)) as c:
        r = await c.get("http://x/a")
    print(r.status_code, seen)
asyncio.run(main())
```

实际输出：

```
200 ['Bearer old', 'Bearer new']
```

**为什么这样做。**

- **在请求前取而不是构造时取**：令牌轮换对调用方透明；同一个 client 用几天也不会拿着过期令牌。
- **刷新只重发一次**：刷新后仍 401 就是凭据本身有问题，再重发只会循环；这次的 401 交给上层映射成"认证失败"异常。
- **provider 是可注入的**：生产里它读环境变量、密钥管理服务或 OAuth 刷新流程，测试里是几行的假函数，所以测试能断言"第一次带旧令牌，第二次带新令牌"，不需要真令牌，也不需要真网络。
- **密钥不出现在日志里**：打日志用 `request.url` 和状态码，不打印 `request.headers`；要打印就先脱敏 `Authorization`。

**易错。** `auth_flow` 是同步生成器，异步 client 也直接用它；如果刷新令牌本身要做网络 IO，需要实现 `async_auth_flow`（异步生成器）而不是在同步版本里阻塞事件循环。

<details class="pt" markdown="1"><summary>出处</summary>

HTTPX 文档：Authentication（Custom authentication schemes、auth_flow）。https://www.python-httpx.org/advanced/authentication/（2026-12-15 读，httpx 0.28.1 上运行验证）

</details>
