---
id: ai-agent-loop-tool-failures
node: ai.agent-loop
type: qa
step: 3
---
## Q
同一批里一个工具抛了异常，一个调用的工具名不存在，还有一个正常。循环应该怎么处理？把异常文本原样回给模型，和固定一个错误码，各有什么问题？

## A
**工具失败变成错误结果，不中断整批；错误内容用固定的码，不带异常文本**

- **每个调用都有结果**：抛异常的得到 `{"ok": false, "error": "tool_error"}`，未知工具得到 `unknown_tool`，正常的照常返回；一个失败不取消同批别的调用；
- **Claude API 的做法**：失败的工具结果用 `is_error: true` 回给模型，模型可以重试或向用户说明；要限制重试次数，否则又是一个无限循环；
- **为什么用固定码**：异常文本里可能有密钥、文件路径、内部地址；它还是工具输出，不可信，原样放回上下文等于让外部内容直接对模型说话；固定码两样都不会泄露；
- **未知工具也算一次尝试**，占预算，否则模型可以靠乱编工具名免费循环；
- **返回值也要检查**：工具返回的不是 JSON 能表示的值，同样当作 `tool_error`；
- **不是所有错误都回给模型**：模型自己抛的异常、预算耗尽属于调用方的问题，原样向外传，不包装成对话内容。

```python
def execute(tools, call):
    fn = tools.get(call["name"])
    if fn is None:
        return {"ok": False, "error": "unknown_tool"}
    try:
        return {"ok": True, "value": fn(**call["arguments"])}
    except Exception:                                    # 参数绑定错误、工具自己的异常
        return {"ok": False, "error": "tool_error"}      # 不带异常文本

def boom(): raise RuntimeError("db password=hunter2 at /srv/app/db.py")
tools = {"ok": lambda x: x + 1, "boom": boom}
batch = [{"name": "ok", "arguments": {"x": 1}}, {"name": "boom", "arguments": {}},
         {"name": "nope", "arguments": {}}, {"name": "ok", "arguments": {"y": 2}}]
for call in batch: print(call["name"], execute(tools, call))
# ok {'ok': True, 'value': 2}
# boom {'ok': False, 'error': 'tool_error'}
# nope {'ok': False, 'error': 'unknown_tool'}
# ok {'ok': False, 'error': 'tool_error'}   参数名错也是 tool_error
```

**知识点：**工具调用循环（Tool-Calling Agent Loop）
