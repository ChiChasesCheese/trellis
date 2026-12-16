---
id: cc-input-struct-stream-end-cases
node: input.structured
type: qa
step: 11
---
## Q
Your SSE parser buffers chunks and cuts frames at a blank line. What should it do when the server sends CRLF line endings, when the stream ends mid-character, and when the last frame has no blank line after it? Show the test.

## A
**CRLF: normalise. Ends mid-character: replace, do not crash. Final frame without a blank line: flush it, a deliberate deviation from the spec.**

```mermaid
flowchart TD
  A["流结束"] --> B{"缓冲区有内容？"}
  B -->|"没有"| C["结束"]
  B -->|"有"| D["解码残余，坏字节替换"]
  D --> E["当作最后一帧解析"]
```

```python
raw = b'data: {"t":"\xe4\xbd\xa0"}\r\n\r\ndata: tail'            # CRLF, and no blank line at the end
want = ['{"t":"你"}', 'tail']

def test_crlf_every_cut():
    for i in range(len(raw) + 1):
        assert parse([raw[:i], raw[i:]]) == want, i

def test_ends_mid_character():
    out = parse([b'data: ok\n\ndata: \xe4\xbd'])                # stream stops inside 你
    assert out == ['ok', '�']                              # no UnicodeDecodeError
```

Both pass with the incremental decoder built with `errors="replace"`, a trailing `\r` held back, and `close()` flushing the buffer.

- **CRLF** is legal SSE (`\r\n`, `\r`, `\n`). The cut `...\r` | `\n...` is the trap: normalising each chunk alone sees a lone `\r` and then a lone `\n`, producing two line ends.
- **`errors="replace"`**: a truncated or damaged character becomes U+FFFD and the stream goes on; with strict decoding one bad byte kills the whole answer.
- **Flush deviates on purpose.** WHATWG says a browser discards an incomplete final event at end of file. For model streams a truncated last frame is better surfaced than lost.

## Q zh
SSE 解析器缓冲块并在空行处切帧。服务器发 CRLF 行结束符、流在字符中间结束、最后一帧后面没有空行，各该怎么办？测试怎么写？

## A zh
**CRLF：规范化。在字符中间结束：替换，不崩溃。没有空行的最后一帧：冲出来，这是对规范的有意偏离。**

```mermaid
flowchart TD
  A["流结束"] --> B{"缓冲区有内容？"}
  B -->|"没有"| C["结束"]
  B -->|"有"| D["解码残余，坏字节替换"]
  D --> E["当作最后一帧解析"]
```

```python
raw = b'data: {"t":"\xe4\xbd\xa0"}\r\n\r\ndata: tail'            # CRLF, and no blank line at the end
want = ['{"t":"你"}', 'tail']

def test_crlf_every_cut():
    for i in range(len(raw) + 1):
        assert parse([raw[:i], raw[i:]]) == want, i

def test_ends_mid_character():
    out = parse([b'data: ok\n\ndata: \xe4\xbd'])                # stream stops inside 你
    assert out == ['ok', '�']                              # no UnicodeDecodeError
```

两个测试通过的前提：增量解码器用 `errors="replace"`、留住结尾的 `\r`、`close()` 冲出缓冲区。

- **CRLF** 是合法的 SSE（`\r\n`、`\r`、`\n`）。陷阱在 `...\r` | `\n...` 这种切法：对每块单独规范化，会把一个 `\r` 和一个 `\n` 当成两个行结束。
- **`errors="replace"`**：被截断或损坏的字符变成 U+FFFD，流继续；严格解码时一个坏字节就毁掉整个回答。
- **有意偏离规范。** WHATWG 规定浏览器在文件结束时丢弃不完整的最后一个事件；模型流里把截断的最后一帧交出来，比让它消失好。
