---
id: aie-ui-stream-partial-json
node: t12.streaming
type: qa
step: 3
tags: [实践]
---
## Q
**流式解析 · 半截 JSON：工具参数和结构化输出边生成边显示**｜实践 · 必会

模型在生成工具参数 `{"city":"San Fr`，或者让它直接返回一个结构化的 JSON 对象。流还没结束，`json.loads` 会报错。怎么做到边生成边显示，又不会把半截参数拿去执行？

## A
**把半截 JSON 补全成可解析的最长前缀只用于显示，执行等 `tool-input-available`。** 根因：半截值（`"San Fr"`）可能是最终值的前缀，也可能最后被改写。补全：扫一遍记下没闭合的字符串和括号，补上引号和闭括号；还不行就回退到上一个逗号：

```python
import json

def parse_partial_json(s: str):
    stack, in_str, esc = [], False, False
    for ch in s:
        if in_str:
            if esc: esc = False
            elif ch == "\\": esc = True
            elif ch == '"': in_str = False
        elif ch == '"': in_str = True
        elif ch in "{[": stack.append("}" if ch == "{" else "]")
        elif ch in "}]": stack.pop()
    tail = s + ('"' if in_str else "")
    for cut in range(len(tail), 0, -1):
        try:
            return json.loads(tail[:cut].rstrip(",: ") + "".join(reversed(stack)))
        except json.JSONDecodeError:
            continue
```

`{"city":"San Fr` 得到 `{'city': 'San Fr'}`；`{"city":"SF","temp":` 得到 `{'city': 'SF'}`（值还没来，先不显示）。执行等 `tool-input-available`，那时参数完整并通过 schema 校验。结构化输出边生成边渲染同理。

```mermaid
flowchart TD
  A["累积参数文字"] --> B["补全成可解析前缀"]
  B --> C["界面显示半截参数"]
  A --> D["参数完整帧"]
  D --> E["schema 校验"]
  E --> F["执行工具"]
```

**和帧缓冲的分工：** 帧缓冲保证每个事件完整；半截 JSON 补全处理**一个事件的内容本身**没写完（参数分成许多 `tool-input-delta`，增量文字累积后再补全）。

<details class="pt" markdown="1"><summary>出处</summary>

AI SDK 文档《Stream Protocols》（ai-sdk.dev/docs/ai-sdk-ui/stream-protocol，2026-12-15 读：tool-input-start、tool-input-delta、tool-input-available，UI 对累积的文字按部分 JSON 解析）；代码已在本地运行验证

</details>
