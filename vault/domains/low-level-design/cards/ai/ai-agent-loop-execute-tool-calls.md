---
id: ai-agent-loop-execute-tool-calls
node: ai.agent-loop
type: qa
step: 6
---
## Q
智能体循环里，模型要求调用工具 `add(a, b)`，但这次它给的是未知的工具名、缺了参数、给了字符串 `"x"` 当整数，或者工具跑了很久。`execute(tools, call, timeout)` 怎么写，才能让循环不崩、模型下一轮能自己改正？

## A
**查名字、校验参数、带超时执行；三种失败都返回带 `is_error` 的数据，不抛异常**

```mermaid
flowchart TD
  A["工具调用"] --> B{"名字存在？"}
  B -->|"否"| E["错误：<br/>列出可用工具"]
  B -->|"是"| C{"参数合法？"}
  C -->|"否"| F["错误：<br/>列出问题"]
  C -->|"是"| D["带超时执行"]
  D -->|"超时<br/>或异常"| G["错误：<br/>类型与信息"]
  D -->|"返回"| H["结果，非错误"]
```

```python
import asyncio

def check(schema, args):                       # 只支持 required 和 type；真实项目用 JSON Schema 库
    if not isinstance(args, dict): return ["arguments must be an object"]
    types = {"string": str, "integer": int, "number": (int, float), "boolean": bool, "array": list, "object": dict}
    errs = [f"missing: {k}" for k in schema.get("required", []) if k not in args]
    for k, v in args.items():
        spec = schema.get("properties", {}).get(k)
        if spec is None: errs.append(f"unknown: {k}"); continue
        t = types.get(spec.get("type"))             # 不认识的类型：接受，不崩
        if t and (not isinstance(v, t) or (isinstance(v, bool) and spec["type"] != "boolean")):
            errs.append(f"{k}: expected {spec['type']}")
    return errs

async def execute(tools, call, timeout):
    tool = tools.get(call.get("name"))
    if tool is None: return {"content": f"unknown tool {call['name']}; have {sorted(tools)}", "is_error": True}
    errs = check(tool["spec"]["parameters"], call["arguments"])
    if errs: return {"content": "invalid arguments: " + "; ".join(errs), "is_error": True}
    try:
        async with asyncio.timeout(timeout):
            return {"content": str(await tool["fn"](**call["arguments"])), "is_error": False}
    except TimeoutError: return {"content": f"timed out after {timeout}s", "is_error": True}
    except Exception as e: return {"content": f"{type(e).__name__}: {e}", "is_error": True}
```

- **错误当观察返回**：把"unknown tool nope; have ['add']"作为工具结果放回对话，模型下一轮通常能自己改正；抛异常则整个循环结束，用户什么也拿不到。可用工具名是给模型的纠正线索。
- **校验器自己不能崩**：`arguments` 不是对象（`None`、字符串、列表）得到 `arguments must be an object`；schema 里不认识的类型直接接受；`True` 是 `int` 的子类，所以非 `boolean` 类型要单独排除它。
- **`except Exception` 不是 `BaseException`**：`CancelledError` 要继续往外传，外层的整体超时才有效。
- **实际结果**：未知工具得到 `unknown tool nope; have ['add']`，错误参数得到 `invalid arguments: a: expected integer`，工具睡过超时得到 `timed out after 1.0s`。

<details class="pt" markdown="1"><summary>出处</summary>

Anthropic 文档 Tool use：`tool_result` 带 `is_error: true` 把失败交还给模型，每个 `tool_use` 都要有对应的 `tool_result`：https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/implement-tool-use（2026-12-15 读）。示例在 Python 3.14 上运行验证。

</details>

**知识点：**工具调用循环（Tool-Calling Agent Loop）
