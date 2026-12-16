---
id: cc-input-struct-tool-call-preview
node: input.structured
type: qa
step: 14
---
## Q
A UI wants to show a tool call's arguments while they are still streaming in, for example `{"path": "/src/a.py", "lines": [1, 2` cut off mid-way. `json.loads` fails on every prefix. How do you build a live preview, and what must you never do with its result?

## A
**Close the open string and brackets with a stack, retry `json.loads`, return `None` when it still fails. The result is for a human to look at; it is never executed.**

```mermaid
flowchart TD
  A["半截 JSON 文本"] --> B["扫描：记字符串与括号"]
  B --> C["补上引号和闭括号"]
  C --> D{"json.loads 成功？"}
  D -->|"是"| E["给界面显示"]
  D -->|"否"| F["返回 None"]
```

```python
import json

def preview(partial):
    stack, in_str, esc = [], False, False
    for ch in partial:
        if in_str:
            if esc: esc = False
            elif ch == "\\": esc = True
            elif ch == '"': in_str = False
        elif ch == '"': in_str = True
        elif ch in "{[": stack.append("}" if ch == "{" else "]")
        elif ch in "}]" and stack: stack.pop()
    if not in_str: partial = partial.rstrip().rstrip(",")      # dangling comma
    tail = '"' if in_str else ""
    for fix in (tail, tail + "null", ""):              # may stop after `"key":`
        try: return json.loads(partial + fix + "".join(reversed(stack)))
        except json.JSONDecodeError: pass
    return None

s = '{"path": "/src/a.py", "lines": [1, 2'
print([preview(s[:i]) for i in (10, 20, 40)], preview('[1,2,'), preview('{"a": tr'))
```

Actual output: `[{'path': ''}, {'path': '/src/a.py'}, {'path': '/src/a.py', 'lines': [1, 2]}] [1, 2] None`.

- **The escape flag is the trap.** A `\"` inside a string must not close it, while `\\` followed by `"` must; `preview('{"q": "a\\"b')` returns `{'q': 'a"b'}`.
- **Never execute it.** The preview of `{"path": "/tmp/a` shows `/tmp/a`, not the path that will arrive. Execute only after the finish signal and a strict `json.loads`.
- **Lossy by design.** A half literal (`tr`), `1.` or a dangling `\u00` previews as `None`: show a spinner, not an error.

## Q zh
界面想在工具调用的参数还在流入时就显示出来，比如被截断的 `{"path": "/src/a.py", "lines": [1, 2`。`json.loads` 对每个前缀都会失败。怎么做实时预览？它的结果绝不能拿来做什么？

## A zh
**用栈补上未闭合的字符串和括号，再 `json.loads`；还失败就返回 `None`。结果只给人看，绝不执行。**

```mermaid
flowchart TD
  A["半截 JSON 文本"] --> B["扫描：记字符串与括号"]
  B --> C["补上引号和闭括号"]
  C --> D{"json.loads 成功？"}
  D -->|"是"| E["给界面显示"]
  D -->|"否"| F["返回 None"]
```

```python
import json

def preview(partial):
    stack, in_str, esc = [], False, False
    for ch in partial:
        if in_str:
            if esc: esc = False
            elif ch == "\\": esc = True
            elif ch == '"': in_str = False
        elif ch == '"': in_str = True
        elif ch in "{[": stack.append("}" if ch == "{" else "]")
        elif ch in "}]" and stack: stack.pop()
    if not in_str: partial = partial.rstrip().rstrip(",")      # dangling comma
    tail = '"' if in_str else ""
    for fix in (tail, tail + "null", ""):              # may stop after `"key":`
        try: return json.loads(partial + fix + "".join(reversed(stack)))
        except json.JSONDecodeError: pass
    return None

s = '{"path": "/src/a.py", "lines": [1, 2'
print([preview(s[:i]) for i in (10, 20, 40)], preview('[1,2,'), preview('{"a": tr'))
```

- **转义标志是陷阱。** 字符串里的 `\"` 不能结束字符串，而 `\\` 后面的 `"` 要结束；`preview('{"q": "a\\"b')` 得到 `{'q': 'a"b'}`。
- **绝不执行。** `{"path": "/tmp/a` 的预览显示 `/tmp/a`，不是最终会到达的真实路径；拿它跑工具就是拿猜测跑工具。要等流的结束信号，并对完整文本做严格的 `json.loads` 之后才执行。
- **有意有损。** 半截字面量（`tr`）、`1.`、残缺的 `\u00` 预览是 `None`：显示加载中，不要显示错误。
