---
id: cc-input-struct-stream-frames
node: input.structured
type: qa
step: 10
---
## Q
A model's reply arrives as an SSE stream (server-sent events: `data: ...` lines, one event per blank-line-terminated frame) in arbitrary byte chunks. A chunk can end in the middle of a frame, a line, even a Chinese character. How do you parse it so the result does not depend on where the chunks were cut?

## A
**Keep a buffer. Cut only at the frame delimiter, keep the incomplete tail for the next chunk, and flush a last frame with no trailing blank line when the stream closes.**

```mermaid
flowchart TD
  A["chunk 到达"] --> B["增量解码"]
  B --> C["追加到 buf"]
  C --> D{"有空行？"}
  D -->|"有"| E["切出一帧解析"]
  E --> D
  D -->|"没有"| F["尾巴留给下一块"]
  G["流关闭"] --> H["冲出最后一帧"]
```

```python
import codecs

class SSE:
    def __init__(self):
        self.dec = codecs.getincrementaldecoder("utf-8")(errors="replace")   # bad byte -> U+FFFD
        self.buf = ""
    def feed(self, chunk: bytes):
        t = self.buf + self.dec.decode(chunk)
        hold = t.endswith("\r")                              # may be half of a split \r\n
        t = (t[:-1] if hold else t).replace("\r\n", "\n").replace("\r", "\n")
        self.buf, out = t + ("\r" if hold else ""), []
        while "\n\n" in self.buf:                            # cut at a frame boundary
            frame, self.buf = self.buf.split("\n\n", 1)
            out += self._frame(frame)
        return out
    def close(self):
        t = (self.buf + self.dec.decode(b"", final=True)).replace("\r", "\n")
        self.buf = ""
        return self._frame(t) if t.strip() else []           # last frame, no blank line
    def _frame(self, frame):
        data = [l[5:].removeprefix(" ") for l in frame.split("\n") if l.startswith("data:")]
        return ["\n".join(data)] if data else []             # comments, other fields: ignored
```

Chunks fed then `close()` turn `: ping\n\ndata: {"t":"你好"}\n\ndata: [DONE]` into `['{"t":"你好"}', '[DONE]']`, also with CRLF line endings, however the bytes are cut.

- **Incremental decoder.** Bytes cut inside `你` would raise `UnicodeDecodeError`; the decoder waits for the rest.
- **Line endings** may be `\r\n`, `\r` or `\n`; normalise after holding back a trailing `\r`.
- **Skip, do not fail:** `:` comments, unknown fields; stop at `[DONE]` (API convention).

<details class="pt" markdown="1"><summary>出处</summary>

WHATWG HTML Standard 9.2 Server-sent events: https://html.spec.whatwg.org/multipage/server-sent-events.html（2026-12-15 读）；https://docs.python.org/3/library/codecs.html

</details>

## Q zh
模型的回复是 SSE 流（server-sent events：`data: ...` 行，以空行结尾的一帧是一个事件），以任意字节块到达。一个块可能在帧中间、行中间、甚至一个汉字的中间结束。怎么解析，才能让结果不依赖块是在哪里切的？

## A zh
**维护一个缓冲区。只在帧分隔符处切，把不完整的尾巴留给下一块；流关闭时，把没有结尾空行的最后一帧也冲出来。**

```mermaid
flowchart TD
  A["chunk 到达"] --> B["增量解码"]
  B --> C["追加到 buf"]
  C --> D{"有空行？"}
  D -->|"有"| E["切出一帧解析"]
  E --> D
  D -->|"没有"| F["尾巴留给下一块"]
  G["流关闭"] --> H["冲出最后一帧"]
```

```python
import codecs

class SSE:
    def __init__(self):
        self.dec = codecs.getincrementaldecoder("utf-8")(errors="replace")   # bad byte -> U+FFFD
        self.buf = ""
    def feed(self, chunk: bytes):
        t = self.buf + self.dec.decode(chunk)
        hold = t.endswith("\r")                              # may be half of a split \r\n
        t = (t[:-1] if hold else t).replace("\r\n", "\n").replace("\r", "\n")
        self.buf, out = t + ("\r" if hold else ""), []
        while "\n\n" in self.buf:                            # cut at a frame boundary
            frame, self.buf = self.buf.split("\n\n", 1)
            out += self._frame(frame)
        return out
    def close(self):
        t = (self.buf + self.dec.decode(b"", final=True)).replace("\r", "\n")
        self.buf = ""
        return self._frame(t) if t.strip() else []           # last frame, no blank line
    def _frame(self, frame):
        data = [l[5:].removeprefix(" ") for l in frame.split("\n") if l.startswith("data:")]
        return ["\n".join(data)] if data else []             # comments, other fields: ignored
```

- **增量解码器。** 字节在"你"字中间被切开时直接解码会抛 `UnicodeDecodeError`，增量解码器会等后半。
- **行结束符**可能是 `\r\n`、`\r` 或 `\n`；先留住结尾的 `\r` 再规范化。
- **跳过，不要报错：** `:` 注释、不认识的字段；遇到 `[DONE]`（API 的约定）就停。
