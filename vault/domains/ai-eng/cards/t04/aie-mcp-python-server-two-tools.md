---
id: aie-mcp-python-server-two-tools
node: t04.mcp
type: qa
step: 2
tags: [实践]
---
## Q
**MCP · 用 Python 写一个暴露两个 tool 的 MCP server：必须做对什么？**｜实践 · 必会

现场写：一个"工单"server，一个读 tool（分页列出工单），一个写 tool（关闭工单）。要点是什么？

## A
先定义：**MCP server 向客户端声明 tool**（名字、描述、JSON schema 形式的输入），客户端把它们放进模型的工具列表，模型发起调用，server 执行并返回结果。官方 Python SDK（`mcp` 2.x）用 `MCPServer`（1.x 叫 `FastMCP`）：类型注解生成 JSON schema，docstring 成为描述。

```python
from typing import TypedDict
from mcp.server.mcpserver import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

mcp = MCPServer("tickets")
TICKETS = {f"T-{i}": {"id": f"T-{i}", "title": f"issue {i}", "status": "open"} for i in range(1, 8)}
_done: dict[str, str] = {}          # request_id -> 第一次的结果（生产里放数据库）

class Page(TypedDict):
    items: list[dict]
    next_cursor: int | None

@mcp.tool()
def list_tickets(status: str = "open", cursor: int = 0, limit: int = 3) -> Page:
    """READ. List tickets by status, 3 per call; pass `next_cursor` back as `cursor`."""
    if status not in {"open", "closed"}:
        raise ToolError(f"status must be 'open' or 'closed', got {status!r}")
    if cursor < 0:
        raise ToolError("cursor must be >= 0")
    rows = [t for t in TICKETS.values() if t["status"] == status]
    page = rows[cursor : cursor + max(1, min(limit, 3))]
    nxt = cursor + len(page)
    return {"items": page, "next_cursor": nxt if nxt < len(rows) else None}

@mcp.tool()
def close_ticket(ticket_id: str, request_id: str) -> str:
    """WRITE. Close one ticket. Retrying with the same request_id is safe."""
    if request_id in _done:
        return _done[request_id]
    if ticket_id not in TICKETS:
        raise ToolError(f"unknown ticket {ticket_id}; call list_tickets first")
    TICKETS[ticket_id]["status"] = "closed"
    _done[request_id] = f"closed {ticket_id}"
    return _done[request_id]

if __name__ == "__main__":
    mcp.run(transport="stdio")
```

**必须做对的几件事：**

- **声明清楚：** 名字、描述、带类型的入参；描述标出 `READ`/`WRITE`；返回有类型（`Page`），客户端才拿到结构化内容，返回裸 `dict` 时只有文本；
- **错误当错误返回，不要当传输故障抛：** 预料之内的失败用 `ToolError`，SDK 把它变成 `is_error=True` 的**工具结果**，消息原文给模型读，模型可以改正再调用。其他异常按"崩溃"处理，模型只看到 `Error executing tool <name>`。协议级错误（JSON-RPC error）留给协议本身出问题的情形；
- **写 tool 要幂等：** `close_ticket` 要求 `request_id`，重试返回同一结果；
- **输出要有界：** 返回列表的 tool 必须有服务端强制的条数上限和游标（示例里 `min(limit, 3)` 加 `next_cursor`），因为 tool 输出原样进入模型窗口。示例的游标只是列表下标，翻页途中关掉一张工单就会漏一行；生产里用上次最后一条的 id 做游标。

```mermaid
flowchart TD
  A["模型"] --> B["MCP 客户端"]
  B --> C["MCPServer"]
  C --> D["list_tickets 读"]
  C --> E["close_ticket 写"]
  D -. "ToolError → is_error 结果" .-> B
```

