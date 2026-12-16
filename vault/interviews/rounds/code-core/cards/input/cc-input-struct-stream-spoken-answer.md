---
id: cc-input-struct-stream-spoken-answer
node: input.structured
type: qa
step: 17
---
## Q
In an interview you are asked: "Parse a streamed model response (SSE or newline-delimited JSON) where chunks can split frames in the middle, and assemble the tool-call arguments." How do you answer, in order, and what follow-ups come?

## A
**Say it in this order: buffer, decoding, frames, tool calls, tests. One reason per step.**

1. **Buffer; cut only at the delimiter** (`\n\n` for SSE, `\n` for newline-delimited JSON); keep the incomplete tail.
2. **Decode incrementally.** A network cut can split a multi-byte character; decoding each chunk alone is the bug I name first.
3. **At close, flush the tail.** A last frame with no blank line is still an event.
4. **Frame content.** Join `data:` lines, skip `:` comments and unknown fields, stop at `[DONE]`.
5. **Tool calls.** Concatenate argument text per `index`; `json.loads` only at the end; failure means "incomplete call". A tolerant preview may feed a UI, never a tool.
6. **Tests.** Every cut position, one byte at a time and seeded random cuts give the same events; a malformed frame becomes an error item; the test goes red when the incremental decoder is removed.

```mermaid
flowchart TD
  A["chunk"] --> B["增量解码"]
  B --> C["buffer 切帧"]
  C --> D["data 行或注释"]
  D --> E["按 index 拼参数"]
  E --> F["结束后 loads"]
  F --> G["坏参数是不完整调用"]
```

**Likely follow-ups.**

- **Huge or endless frame?** Cap the buffer (say 1 MB) and fail the stream; an unbounded buffer is a leak an upstream bug can trigger.
- **Connection drops mid-frame?** Mark the stream truncated, keep delivered events, let the caller decide on a retry.
- **Why not `readline()`?** Chunks are arbitrary, so you still buffer, and SSE frames end at a blank line, not a line.
- **Two tool calls in one reply?** Different `index` values, possibly interleaved; execute after both are complete.

## Q zh
面试里被问："解析一个流式的模型回复（SSE 或按行分隔的 JSON），块可能把帧切在中间，并且要拼出工具调用的参数。"怎么按顺序回答，会有什么追问？

## A zh
**按这个顺序说：缓冲区、解码、帧、工具调用、测试。每一步一句理由。**

1. **缓冲区，只在分隔符处切**（SSE 是 `\n\n`，按行 JSON 是 `\n`），不完整的尾巴留下。
2. **增量解码。** 网络可能切开多字节字符；每块单独 `decode` 是我第一个会指出的错误。
3. **关闭时冲出尾巴。** 没有空行结尾的最后一帧仍是一个事件。
4. **帧内容。** 连接 `data:` 行，跳过 `:` 注释和不认识的字段，遇到 `[DONE]` 停止。
5. **工具调用。** 按 `index` 拼参数文本，结束后才 `json.loads`；失败表示"调用不完整"。宽容的预览只给界面，绝不给工具。
6. **测试。** 每个切点、逐字节、固定种子的随机切法得到相同事件；坏帧变成错误项；去掉增量解码器后测试要变红。

```mermaid
flowchart TD
  A["chunk"] --> B["增量解码"]
  B --> C["buffer 切帧"]
  C --> D["data 行或注释"]
  D --> E["按 index 拼参数"]
  E --> F["结束后 loads"]
  F --> G["坏参数是不完整调用"]
```

**可能的追问。**

- **一帧特别大或永远不结束？** 给缓冲区设上限（例如 1 MB）并让流失败；无上限的缓冲区是上游 bug 就能触发的泄漏。
- **连接在帧中间断了？** 标记流被截断，保留已交付的事件，由调用方决定是否重试。
- **为什么不用 `readline()`？** 块是任意切的，仍要缓冲；SSE 的帧以空行结束，不是一行。
- **一次回复两个工具调用？** `index` 不同，可能交错；两个都完整后再执行。
