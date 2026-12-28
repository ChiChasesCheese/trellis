---
id: aie-mcp-server-bounded-tested
node: t04.mcp
type: qa
step: 4
tags: [面试]
---
## Q
**MCP · 面试里被问：这个 MCP server 怎么保证输出有界、写入安全、并且不靠模型就能测？**｜面试 · 必会

## A
**输出有界、写入幂等、测试绕开模型在进程内调用 server；因为 tool 输出原样进模型窗口，而 server 契约是确定的。** 要点：

- **输出有界：** 每个返回列表的 tool 有服务端强制的上限（`max(1, min(limit, 3))`，不信任客户端传的 `limit`；负的 `cursor` 用 `ToolError` 拒绝），返回 `next_cursor` 让调用方继续；文本字段截断；整个响应有字节上限，超出时返回 `truncated` 标记；理由是 tool 输出会原样进模型窗口，没有上限的 tool 等于让任何一次调用都可能撑爆上下文，并让每一轮重复付费；
- **分页用游标，不用页码偏移：** 数据变化时 offset 会漏行或重复；游标应指向"上次看到的那一条"（如它的 id）；下面被测的示例为了短，游标就是列表下标，只适合不变的数据；
- **写 tool 幂等且标注：** 描述写明 `WRITE`，要求调用方传 `request_id`，重复返回第一次的结果；不可逆写要么不暴露，要么让客户端在调用前向用户确认（MCP 客户端通常会显示将要调用的 tool 和参数）；
- **错误可读：** 失败消息说明下一步（"unknown ticket T-9; call list_tickets first"），用 `ToolError`，让模型自己修正；
- **认证和限流（远程）：** 按调用者记账；
- **测试：不经过模型，在进程内调用 server。** 模型的行为不确定、慢、花钱，而 server 的契约（工具列表、分页上限、错误格式、幂等）是确定的，应该用普通单元测试覆盖。官方 SDK 的 `Client` 可以直接接收 server 对象，在同一进程里走完整的协议流程，不启动子进程、不开端口。

```python
# test_srv.py   （运行：pytest --asyncio-mode=auto，需要 pytest-asyncio）
from mcp import Client
from srv import mcp          # 暴露 list_tickets / close_ticket 的 MCPServer 对象

async def call(name, args):
    async with Client(mcp) as c:      # 进程内：不起子进程，不经过模型
        return await c.call_tool(name, args)

async def test_page_is_bounded_and_has_cursor():
    r = await call("list_tickets", {"limit": 100})     # 客户端要 100，服务端只给 3
    assert not r.is_error
    assert len(r.structured_content["items"]) == 3
    assert r.structured_content["next_cursor"] == 3

async def test_bad_argument_is_error_result_not_crash():
    r = await call("list_tickets", {"status": "bogus"})
    assert r.is_error and "must be 'open' or 'closed'" in r.content[0].text

async def test_negative_cursor_rejected_and_limit_clamped():
    r = await call("list_tickets", {"cursor": -1})
    assert r.is_error and "cursor must be >= 0" in r.content[0].text
    r = await call("list_tickets", {"limit": -5})
    assert not r.is_error and len(r.structured_content["items"]) == 1

async def test_write_is_idempotent():
    a = await call("close_ticket", {"ticket_id": "T-2", "request_id": "r1"})
    b = await call("close_ticket", {"ticket_id": "T-2", "request_id": "r1"})
    assert a.content[0].text == b.content[0].text == "closed T-2"
```

这些测试在 `mcp` 2.3.0 上全部通过。注意 `async with Client(...)` 要在测试函数内部打开和关闭；把它放进异步 fixture 里 yield，在 pytest-asyncio 下拆除时会报 task group 错误。

```mermaid
flowchart TD
  A["pytest"] --> B["Client(mcp)：进程内连接"]
  B --> C["call_tool"]
  C --> D["断言上限与错误"]
  E["模型"] -. "不参与" .-> C
```

**面试官可能追问：**
- **"模型选 tool 的能力怎么测？"** 那是另一层：用一批任务跑端到端评测，统计选对 tool 和填对参数的比例；server 的单元测试不能替代它；
- **"tool 很多时呢？"** 每个 tool 的定义都占上下文，数量大时只暴露当前任务需要的子集，或让 agent 按需加载；
- **"怎么防 tool 描述被篡改注入？"** 第三方 server 的描述属于不可信输入，只接入可信来源，并固定版本。
