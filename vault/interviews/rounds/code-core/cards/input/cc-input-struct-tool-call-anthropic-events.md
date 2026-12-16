---
id: cc-input-struct-tool-call-anthropic-events
node: input.structured
type: qa
step: 13
---
## Q
Claude's streaming API sends a tool call as events: `content_block_start` (a `tool_use` block with `id` and `name`, `input: {}`), many `content_block_delta` events whose `delta` is `{"type": "input_json_delta", "partial_json": "..."}`, then `content_block_stop`. How do you assemble the arguments, and what is different from the OpenAI chunk shape?

## A
**Same assembler, different adapter: key by the content block `index`, take `id` and `name` from `content_block_start`, concatenate `partial_json`, parse at `content_block_stop`.**

```mermaid
%%{init: {'sequence': {'wrap': false}}}%%
sequenceDiagram
  autonumber
  participant S as 流
  participant A as 组装器
  S->>A: block_start：id、name
  S->>A: delta：partial_json 空串
  S->>A: delta：partial_json 片段
  S->>A: block_stop
  A->>A: 此刻才 json.loads
```

```python
def anthropic_to_deltas(event):
    """Map one streaming event to the delta shape ToolCalls.add() takes (or None)."""
    t = event["type"]
    if t == "content_block_start" and event["content_block"]["type"] == "tool_use":
        b = event["content_block"]
        return {"index": event["index"], "id": b["id"], "function": {"name": b["name"]}}
    if t == "content_block_delta" and event["delta"]["type"] == "input_json_delta":
        return {"index": event["index"], "function": {"arguments": event["delta"]["partial_json"]}}
    return None                                  # text deltas, message_delta, ping: not tool input
```

Feeding the documented weather example (block `index` 1, pieces `""`, `{"location":`, ` "San`, ` Francisc`, `o,`, ` CA"}`) through this adapter and the `ToolCalls` assembler gives `{'location': 'San Francisco, CA'}`.

- **`index` counts every content block**, text included, so the tool block above has index 1, not 0. Keying by it is correct; assuming "first tool = 0" is not.
- **The first `partial_json` is `""`**, and the `content_block_start` carries `input: {}`: ignore that `{}`, use only the deltas.
- **Parse at `content_block_stop`** (or message end); `stop_reason: "max_tokens"` can leave the JSON cut, so a parse failure is an incomplete call, exactly as before.
- **Delays are normal:** the API emits a key and value once complete, so events can pause mid-call.

<details class="pt" markdown="1"><summary>出处</summary>

Anthropic Messages streaming（tool use 的 `input_json_delta` 与 `partial_json`、`content_block_start/stop` 事件、示例流）：https://platform.claude.com/docs/en/build-with-claude/streaming（2026-12-15 读）

</details>

## Q zh
Claude 的流式接口把工具调用发成事件：`content_block_start`（`tool_use` 块，带 `id` 和 `name`，`input: {}`）、很多 `content_block_delta`（`delta` 是 `{"type": "input_json_delta", "partial_json": "..."}`）、最后 `content_block_stop`。怎么拼出参数？和 OpenAI 的块形状有什么不同？

## A zh
**同一个组装器，换一个适配器：按内容块的 `index` 做键，`id` 和 `name` 取自 `content_block_start`，拼接 `partial_json`，在 `content_block_stop` 时解析。**

```mermaid
%%{init: {'sequence': {'wrap': false}}}%%
sequenceDiagram
  autonumber
  participant S as 流
  participant A as 组装器
  S->>A: block_start：id、name
  S->>A: delta：partial_json 空串
  S->>A: delta：partial_json 片段
  S->>A: block_stop
  A->>A: 此刻才 json.loads
```

```python
def anthropic_to_deltas(event):
    """Map one streaming event to the delta shape ToolCalls.add() takes (or None)."""
    t = event["type"]
    if t == "content_block_start" and event["content_block"]["type"] == "tool_use":
        b = event["content_block"]
        return {"index": event["index"], "id": b["id"], "function": {"name": b["name"]}}
    if t == "content_block_delta" and event["delta"]["type"] == "input_json_delta":
        return {"index": event["index"], "function": {"arguments": event["delta"]["partial_json"]}}
    return None                                  # text deltas, message_delta, ping: not tool input
```

按文档里的天气示例（块 `index` 为 1，片段依次是 `""`、`{"location":`、` "San`、` Francisc`、`o,`、` CA"}`）经这个适配器和 `ToolCalls` 组装，得到 `{'location': 'San Francisco, CA'}`。

- **`index` 数的是所有内容块**，包括文本块，所以上面的工具块是 1 不是 0。按它做键是对的；假设"第一个工具是 0"是错的。
- **第一个 `partial_json` 是 `""`**，`content_block_start` 里的 `input: {}` 要忽略，只用增量。
- **在 `content_block_stop`（或消息结束）时解析**；`stop_reason: "max_tokens"` 可能让 JSON 被截断，解析失败就是"调用不完整"，和之前一样。
- **停顿是正常的：** API 等一个键值完整了才发出，所以调用中间事件可能暂停。
