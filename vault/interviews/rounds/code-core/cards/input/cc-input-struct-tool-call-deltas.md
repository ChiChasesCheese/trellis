---
id: cc-input-struct-tool-call-deltas
node: input.structured
type: qa
step: 12
---
## Q
In a streamed model reply, a tool call does not arrive as one JSON object. The stream carries pieces: `{"index": 0, "id": "c1", "function": {"name": "search", "arguments": ""}}`, then `{"index": 0, "function": {"arguments": "{\"q\": \"a"}}`, then more. Two calls can be interleaved. How do you assemble the calls, and when may you parse the arguments?

## A
**Concatenate the argument text per call `index`; parse only when the stream says the calls are complete.**

```mermaid
sequenceDiagram
  autonumber
  participant S as 流
  participant A as 组装器
  participant U as 预览
  S->>A: 调用 0 的 id 和名字
  S->>A: 调用 1 的 id 和名字
  S->>A: 调用 0 的参数片段
  A-->>U: 补括号，仅展示
  S->>A: 调用 1 的参数片段
  S->>A: 结束信号
  A->>A: 此刻才 json.loads
```

```python
import json

class ToolCalls:
    def __init__(self): self.calls = {}
    def add(self, delta):
        c = self.calls.setdefault(delta["index"], {"id": None, "name": None, "args": ""})
        if delta.get("id"): c["id"] = delta["id"]            # id and name: first piece only
        fn = delta.get("function") or {}
        if fn.get("name"): c["name"] = fn["name"]
        c["args"] += fn.get("arguments") or ""               # concatenate text, do not parse
    def done(self):                                          # one result per call; a bad call hides no other
        out = []
        for i in sorted(self.calls):
            c = self.calls[i]; r = {"id": c["id"], "name": c["name"]}
            try: args = json.loads(c["args"] or "{}")
            except json.JSONDecodeError as e: out.append({**r, "error": "incomplete: " + e.msg}); continue
            ok = isinstance(args, dict) and c["id"] and c["name"]
            out.append({**r, "arguments": args} if ok else {**r, "error": "bad call"})
        return out
```

Fed two interleaved calls (`c1` `search` with `{"q": "a` then `b"}`; `c2` `read` stopping at `{"p`), `done()` returns `[{'id': 'c1', 'name': 'search', 'arguments': {'q': 'ab'}}, {'id': 'c2', 'name': 'read', 'error': 'incomplete: Unterminated string starting at'}]`.

- **Key by `index`.** `id` appears only in a call's first piece, and two calls interleave.
- **Never `json.loads` per piece.** Parse at the end; failure means "incomplete call", reported per call.
- **Check the shape:** arguments must be an object (`[1]` is not), `id` and `name` present.
- **Truncated** output (`finish_reason: "length"`): never execute a repaired guess.

<details class="pt" markdown="1"><summary>出处</summary>

OpenAI chunk 形状按官方 SDK 类型 `ChoiceDeltaToolCall`（`index`、可选 `id`、`function.name/arguments`）核对：https://github.com/openai/openai-python/blob/main/src/openai/types/chat/chat_completion_chunk.py（2026-12-15 读）；API 参考页的流式部分未能读到。

</details>

## Q zh
流式回复里，一个工具调用不是一次到齐的 JSON 对象。流里是一块一块：`{"index": 0, "id": "c1", "function": {"name": "search", "arguments": ""}}`，然后 `{"index": 0, "function": {"arguments": "{\"q\": \"a"}}`，后面还有。两个调用还可能交错。怎么把调用拼出来？参数什么时候才能解析？

## A zh
**按调用的 `index` 把参数文本拼接起来；等流说"调用结束"再解析。**

```mermaid
sequenceDiagram
  autonumber
  participant S as 流
  participant A as 组装器
  participant U as 预览
  S->>A: 调用 0 的 id 和名字
  S->>A: 调用 1 的 id 和名字
  S->>A: 调用 0 的参数片段
  A-->>U: 补括号，仅展示
  S->>A: 调用 1 的参数片段
  S->>A: 结束信号
  A->>A: 此刻才 json.loads
```

```python
import json

class ToolCalls:
    def __init__(self): self.calls = {}
    def add(self, delta):
        c = self.calls.setdefault(delta["index"], {"id": None, "name": None, "args": ""})
        if delta.get("id"): c["id"] = delta["id"]            # id and name: first piece only
        fn = delta.get("function") or {}
        if fn.get("name"): c["name"] = fn["name"]
        c["args"] += fn.get("arguments") or ""               # concatenate text, do not parse
    def done(self):                                          # one result per call; a bad call hides no other
        out = []
        for i in sorted(self.calls):
            c = self.calls[i]; r = {"id": c["id"], "name": c["name"]}
            try: args = json.loads(c["args"] or "{}")
            except json.JSONDecodeError as e: out.append({**r, "error": "incomplete: " + e.msg}); continue
            ok = isinstance(args, dict) and c["id"] and c["name"]
            out.append({**r, "arguments": args} if ok else {**r, "error": "bad call"})
        return out
```

- **用 `index` 做键。** `id` 只出现在一个调用的第一块里，两个调用的块还会交错。
- **绝不对每一块 `json.loads`。** 结束时才解析，失败表示"调用不完整"，且按调用分别报告，一个坏调用不挡住别的。
- **检查形状：** 参数必须是对象（`[1]` 能解析但不是），`id` 和 `name` 必须已到达。
- **截断**（`finish_reason: "length"`）时参数停在字符串中间：绝不执行猜出来的修补结果。
