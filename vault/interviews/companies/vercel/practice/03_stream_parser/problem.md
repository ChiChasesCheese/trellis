# 03 · 流式响应解析：SSE、NDJSON、工具调用参数拼装与断点续传

限时 60 分钟，Python（标准库）。

第一遍先做 Part 1–2（约 35 分钟），跑 `-m \"part1 or part2\"` 的测试；Part 3–4（约 25 分钟）对应面试官的追问，第二遍再做全套。

大模型的回答不是一次返回，而是一边生成一边推送：服务器用一条长连接，每生成几个字就发出一小段数据。网络把这些数据切成任意大小的字节块送到你手里，**块的边界和消息的边界毫无关系**：一条消息可能被切成三块，一块里也可能夹着两条半消息，甚至一个汉字的三个字节被切在两块里。你要写的解析器必须在任何切法下给出同样的结果。更麻烦的是工具调用：模型要调用工具时，参数 JSON 也是一小段一小段推送的，要按序号拼起来，完整了才能解析。最后还要处理连接中途断开：带着"最后收到的事件编号"重连，从断点继续。

## 背景：先把几个词说清楚

| 词 | 白话 |
|---|---|
| SSE（Server-Sent Events，服务器推送事件） | 一种文本协议：一条消息（帧）由若干 `字段: 值` 的行组成，以一个空行结束 |
| 帧字段 | `data:` 消息内容（多行用换行连接）；`event:` 事件类型（默认 `message`）；`id:` 事件编号；`retry:` 建议的重连等待毫秒数；以 `:` 开头的行是注释（常用作心跳） |
| `[DONE]` | 聊天流的约定：`data: [DONE]` 表示正常结束，不是 JSON |
| NDJSON | 每行一个 JSON 对象，用换行分隔 |
| 增量（delta） | 每一帧里新增的那一小段：一小段文字，或一小段工具调用参数 |
| 工具调用增量 | `{"index": 0, "id": "call_a", "function": {"name": "get_weather", "arguments": "{\"ci"}}`：同一个 `index` 的多帧拼成一个调用；`id` 和 `name` 只在第一帧出现，之后的帧只有 `index` 和参数片段 |
| `Last-Event-ID` | 重连时客户端告诉服务器"我收到的最后一个事件编号"，服务器从它之后继续发 |

聊天流的数据帧长这样（`data:` 后面是 JSON）：

```text
id: 3
data: {"choices": [{"delta": {"content": "Hel", "tool_calls": [...]}, "finish_reason": null}]}
```

错误帧是 `event: error`，数据是 `{"error": {"message": "...", "code": "..."}}`，也可能是一段纯文本。

## 任务

### Part 1：SSE 帧解析（约 22 分钟）

`SSEParser`：`feed(bytes) -> list[SSEEvent]` 返回到目前为止**完整**的事件；`close() -> list[SSEEvent]` 在连接结束时调用。`SSEEvent(data, event="message", id=None, retry=None)`。

- 行结束符可以是 `\n`、`\r\n`、单独的 `\r`。`\r\n` 被切在 `\r` 和 `\n` 之间时，不能当成两个换行。
- 字段行：第一个冒号前是字段名，冒号后去掉**一个**前导空格；没有冒号时整行是字段名、值为空串。多个 `data:` 行用 `\n` 连接。未知字段忽略。
- 以 `:` 开头的行是注释，跳过。没有任何 `data:` 行的帧不产生事件。
- 流开头的字节顺序标记（BOM，`\xef\xbb\xbf`）要丢掉，第一个事件不能因此丢失（BOM 也可能被切在两块里）。`retry:` 的值不是纯数字时忽略；`id:` 的值含 NUL 字符时忽略；只有 `id:` 没有 `data:` 的帧不产生事件，但 `last_event_id` 照样更新。
- `id:` 的值在整个流里持续有效：属性 `last_event_id` 是最后一个**已经完整收到的帧**带的编号，事件的 `id` 取当时的 `last_event_id`。只收到半个帧时，那个帧里的 `id:` 还不算数。
- 字节块可能把多字节字符（汉字、emoji）切开，必须用增量解码。
- `close()`：最后一行没有换行、最后一帧没有空行结尾时，仍然当作一帧交出来。

### Part 2：NDJSON 与工具调用拼装（约 13 分钟）

- `NDJSONParser`：`feed` / `close` 返回已经完整的行解析出的对象；空行跳过；**坏行不使连接崩溃**，记进 `errors`（`(去掉首尾空白后的行内容, 错误信息)` 的列表）后跳过；`close()` 处理最后一行没有换行的情况。
- `ToolCallAssembler`：`add(delta)` 按 `index` 累计 `id`、`name` 和参数文本；`raw_arguments(index)` 返回已拼出的文本；`complete() -> list[ToolCall]` 按 `index` 升序解析参数。没有任何参数文本时参数是 `{}`；文本不是合法 JSON，或者不是对象，抛 `ArgumentsError`（带 `index` 和 `raw`）。**不要边收边解析**：参数文本在没完整之前不是合法 JSON，只有 `complete()` 才解析；同一份文本补全之后再次 `complete()` 要成功。参数片段可能把 JSON 字符串里的转义序列切开（`\` 在一块，`n` 在下一块）。

### Part 3：整个聊天流（约 15 分钟）

`ChatStreamReader` 和 `parse_chat_stream(chunks) -> StreamResult`：

- `feed(bytes)` 喂数据；`finished` 表示已经看到 `[DONE]` 或错误事件；`end()` 表示连接干净地结束了（把最后一帧冲出来）；`close() -> StreamResult`。
- `text`：所有 `delta.content` 依次连接；`tool_calls`：用 `ToolCallAssembler` 拼出；`finish_reason`：最后一个非空的 `finish_reason`；`last_event_id`；`done`（看到 `[DONE]`）。
- `[DONE]` 之后的内容全部忽略。`event` 不是 `message` 也不是 `error` 的帧（心跳、统计等）直接容忍跳过。
- **畸形帧**计入 `skipped`，整帧忽略（里面看起来好的部分也不采用），不中断流。畸形包括：数据不是合法 JSON；顶层不是对象；`choices` 缺失或不是列表；`choices[0]` 不是对象；`delta` 不是对象（比如字符串）；`content` 不是字符串（`null` 可以）；`finish_reason` 不是字符串（`null` 可以）；`tool_calls` 不是列表（`null` 可以）；某个工具调用增量不是对象（比如 `null`）、没有整数 `index`（布尔、字符串都不算）、`id` / `function.name` / `function.arguments` 不是字符串。`choices` 是**空列表**的帧（流末尾常见的用量统计帧）是合法的，既不采用也不计入 `skipped`。这些畸形帧可以出现在流的任何位置，不论怎么切字节，结果相同。
- `event: error`：流在这里结束，`StreamResult.error = StreamError(message, code)`，已经收到的文字**保留**，此后的帧忽略；错误数据可以是 `{"error": {"message", "code"}}`、扁平的 `{"message", "code"}`、`{"error": "文字"}` 或纯文本（`message` 就是那段文本，`code` 为 `None`；不是对象的 JSON 也按纯文本处理）。
- 流怎么结束，决定工具参数怎么交：

| 结束方式 | 参数完整 | 参数是半截 |
|---|---|---|
| 收到 `[DONE]` | 返回调用 | 抛 `ArgumentsError` |
| 收到 `error` 事件 | 返回调用 | `tool_calls` 为空列表 |
| 连接直接结束（没有 `[DONE]`，没有错误） | 返回调用 | `tool_calls` 为空列表，**不要把半截 JSON 当成完整参数** |

- 不论字节怎么切（每个位置一刀、逐字节、随机切），结果必须完全一样。

### Part 4：断点续传（约 10 分钟）

`read_with_resume(connect, max_reconnects=3) -> StreamResult`：`connect(last_event_id)` 打开连接，返回字节块的迭代器（第一次传 `None`；断线时还没有收到任何完整的帧，重连传的仍是 `None`），迭代中可能抛 `ConnectionError`。

- 连接中途断开，或者连接干净结束却没有 `[DONE]` 也没有错误：用已经收到的最后一个事件编号再连一次。
- 断开时手里的**半个帧丢弃**，不能和新连接发来的数据拼在一起（服务器会把那一帧整个重发）。
- 各次连接的文字和工具调用增量累加起来，结果和一次不断的流完全相同。
- 看到 `[DONE]` 或错误事件就结束，不再重连。重连次数超过 `max_reconnects` 抛 `ConnectionError`。
- 最后一帧没有结尾空行的流，不能因此被当成"没有结束"而重连。

## 例子

```text
data: {"choices":[{"delta":{"content":"Hi"}}]}\n\n
data: {"choices":[{"delta":{"tool_calls":[{"index":0,"id":"c0","function":{"name":"get","arguments":"{\"a\":"}}]}}]}\n\n
data: {"choices":[{"delta":{"tool_calls":[{"index":0,"function":{"arguments":" 1}"}}]},"finish_reason":"tool_calls"}]}\n\n
data: [DONE]\n\n
```

结果：`text == "Hi"`，`tool_calls == [ToolCall(0, "c0", "get", {"a": 1})]`，`finish_reason == "tool_calls"`，`done == True`。

## 边界情况

- 一个汉字的三个字节在两块里；`\r\n` 在中间切开；一块里有两帧半。
- 空 `data:` 行（值为空串）、`data:` 后面没有空格、`data` 没有冒号。
- 只有注释的帧、没有 `data` 的帧、未知字段。
- 两个并行的工具调用，增量交错到达（`index` 0、1、0、1）。
- 参数是空对象或者完全没有参数文本。
- 断线刚好发生在帧的正中间，以及发生在任何一帧完成之前。

## 面试官会追问

| 追问 | 答题要点 |
|---|---|
| 为什么要缓冲？ | 字节流没有消息边界，TCP 和代理可以在任何位置切开；解析器必须保留不完整的尾巴，等下一块 |
| 怎么证明切法不影响结果？ | 属性测试：同一份输入，每个位置切一刀、逐字节、随机切，结果都与整块输入相同 |
| 工具参数为什么不能边收边解析？ | 半截 JSON 不合法；要给用户预览时才用容忍的部分解析器，但提交执行前必须等完整 |
| 为什么重连要丢掉半个帧？ | 服务器按完整事件续传，半个帧会和重发的整帧拼成垃圾；`id` 在帧完成时才生效，保证编号永远指向"已完整收到"的事件 |
| 服务器怎么支持续传？ | 每个事件带递增 `id`，服务器保留一段重放缓冲或把输出写进可按偏移读取的存储；纯推理服务器没有重放能力，续传要靠持久化的运行记录 |
| 客户端主动取消呢？ | 关闭连接要传播到模型调用和工具执行，避免为放弃的生成继续付费 |
| 代理会怎样影响流？ | 反向代理缓冲会让流看起来"卡住"，要关缓冲、发心跳注释行、设足够长的空闲超时 |

## 评分看什么

- 先问清楚：`[DONE]` 之后、错误之后怎么处理；重复的 `id` 怎么办。
- 不变量用属性测试而不是几个手写切法来证明。
- 错误帧和半截参数有明确的、可被调用方检查的表示，而不是静默吞掉。
- 解析器是纯的（只靠输入字节），好测；网络和重连在最外层。

## 怎么跑

```bash
cd vault/interviews/companies/vercel
uv run --project ../../../.. pytest practice/03_stream_parser -q                 # 参考解
IMPL=starter uv run --project ../../../.. pytest practice/03_stream_parser -q    # 你的 starter.py
```
