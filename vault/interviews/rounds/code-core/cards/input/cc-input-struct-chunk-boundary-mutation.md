---
id: cc-input-struct-chunk-boundary-mutation
node: input.structured
type: qa
step: 16
---
## Q
The cut-every-position test of a stream parser is green. How do you know it can fail at all? And when one frame in the stream holds malformed JSON, should the parser stop, skip it, or report it?

## A
**Break the parser on purpose and watch the test go red; make a malformed frame an item in the result, not an exception.**

```mermaid
flowchart TD
  A["测试全绿"] --> B["故意弄坏解析器"]
  B --> C["换成每块单独 decode"]
  C --> D{"测试变红？"}
  D -->|"是"| E["测试有效"]
  D -->|"否"| F["测试证明不了什么"]
```

```python
import json

def decode_events(payloads):                  # JSON layer on top of parse()
    out = []
    for p in payloads:
        if p == "[DONE]": break
        try: out.append(("ok", json.loads(p)))
        except json.JSONDecodeError: out.append(("error", p))
    return out

# decode_events(parse([STREAM])) ->
# [('ok', {'t': '你'}), ('error', '{oops'), ('ok', {'t': '好'})]
```

- **The mutation.** Replace the incremental decoder with `chunk.decode(errors="replace")`: the every-cut test fails at exactly 4 of 74 positions, the two inside `你` and the two inside `好`. A property test never seen red proves nothing.
- **Malformed frame policy.** Keep streaming and hand the bad frame over as `("error", "{oops")`: one corrupt event in a five-minute stream should not discard the answer that already arrived.
- **All-or-nothing products** decide that in the caller on the first `error` item, not by letting `json.loads` raise from inside the parser.

## Q zh
"每个位置切一刀"的测试是绿的。怎么知道它真的会失败？流里某一帧的 JSON 是坏的，解析器该停下、跳过，还是报告？

## A zh
**故意弄坏解析器，看测试是否变红；坏帧是结果里的一项，不是异常。**

```mermaid
flowchart TD
  A["测试全绿"] --> B["故意弄坏解析器"]
  B --> C["换成每块单独 decode"]
  C --> D{"测试变红？"}
  D -->|"是"| E["测试有效"]
  D -->|"否"| F["测试证明不了什么"]
```

```python
import json

def decode_events(payloads):                  # JSON layer on top of parse()
    out = []
    for p in payloads:
        if p == "[DONE]": break
        try: out.append(("ok", json.loads(p)))
        except json.JSONDecodeError: out.append(("error", p))
    return out

# decode_events(parse([STREAM])) ->
# [('ok', {'t': '你'}), ('error', '{oops'), ('ok', {'t': '好'})]
```

- **变异。** 把增量解码器换成 `chunk.decode(errors="replace")`：每个切点的测试恰好在 74 个位置里的 4 个失败，"你"里 2 个、"好"里 2 个。没见它红过的性质测试什么也证明不了。
- **坏帧策略。** 流继续，坏帧作为 `("error", "{oops")` 交出来：五分钟的流里一个坏事件，不该让已经到达的答案作废。
- **要全有或全无的产品**在调用方看到第一个 `error` 项时决定，而不是让 `json.loads` 从解析器内部抛出。
