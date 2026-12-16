---
id: cc-input-struct-chunk-boundary-property
node: input.structured
type: qa
step: 15
---
## Q
You wrote a stream parser (incremental UTF-8 decoder, buffer cut at the frame delimiter, flush at close) exposed as `parse(chunks)`. A few hand-written chunk lists pass. What test proves the result is the same no matter how the network cuts the bytes?

## A
**Test the property "every way of cutting the same bytes gives the same events": every single cut, one byte at a time, and random multi-cuts with a fixed seed.**

```mermaid
flowchart TD
  A["同一段字节"] --> B["不切：<br/>基准结果"]
  B --> G["再用三种切法"]
  G --> C["每个位置<br/>切一刀"]
  G --> D["逐字节<br/>喂入"]
  G --> E["随机多刀<br/>固定种子"]
  C --> F{"结果等于<br/>基准？"}
  D --> F
  E --> F
```

```python
import random

STREAM = ': ping\n\ndata: {"t":"你"}\n\ndata: {oops\n\ndata: {"t":"好"}\n\ndata: [DONE]\n\n'.encode()
want = parse([STREAM])

def test_every_split():
    for i in range(len(STREAM) + 1):
        assert parse([STREAM[:i], STREAM[i:]]) == want, i      # i names the failing cut
    assert parse([bytes([b]) for b in STREAM]) == want

def test_random_chunks():
    rng = random.Random(7)                                     # fixed seed: replayable
    for _ in range(200):
        cuts = sorted(rng.sample(range(1, len(STREAM)), rng.randint(1, 8)))
        parts = [STREAM[a:b] for a, b in zip([0] + cuts, cuts + [len(STREAM)])]
        assert parse(parts) == want
```

Both pass: 74 cut positions plus the byte-by-byte case, and `want` is `['{"t":"你"}', '{oops', '{"t":"好"}', '[DONE]']`.

- **Exhaustive beats examples.** Hand-written chunks that cut at line ends never land inside `你`; the loop over every cut does.
- **Fixed seed, printed index.** A red run names the cut, and `Random(7)` replays the random case.
- **Random bytes are a different test.** Fuzzing finds crashes, not wrong answers; keep this one as the contract.

## Q zh
你写了一个流解析器（增量 UTF-8 解码器、在帧分隔符处切的缓冲区、关闭时冲出尾巴），暴露为 `parse(chunks)`。手写的几组块能通过。什么测试才能证明"不管网络怎么切字节，结果都一样"？

## A zh
**测试这条性质："同一段字节，每一种切法的事件都相同"：每个位置切一刀、逐字节喂入、固定种子的随机多刀。**

```mermaid
flowchart TD
  A["同一段字节"] --> B["不切：<br/>基准结果"]
  B --> G["再用三种切法"]
  G --> C["每个位置<br/>切一刀"]
  G --> D["逐字节<br/>喂入"]
  G --> E["随机多刀<br/>固定种子"]
  C --> F{"结果等于<br/>基准？"}
  D --> F
  E --> F
```

```python
import random

STREAM = ': ping\n\ndata: {"t":"你"}\n\ndata: {oops\n\ndata: {"t":"好"}\n\ndata: [DONE]\n\n'.encode()
want = parse([STREAM])

def test_every_split():
    for i in range(len(STREAM) + 1):
        assert parse([STREAM[:i], STREAM[i:]]) == want, i      # i names the failing cut
    assert parse([bytes([b]) for b in STREAM]) == want

def test_random_chunks():
    rng = random.Random(7)                                     # fixed seed: replayable
    for _ in range(200):
        cuts = sorted(rng.sample(range(1, len(STREAM)), rng.randint(1, 8)))
        parts = [STREAM[a:b] for a, b in zip([0] + cuts, cuts + [len(STREAM)])]
        assert parse(parts) == want
```

两个测试都通过：74 个切点加逐字节，`want` 是 `['{"t":"你"}', '{oops', '{"t":"好"}', '[DONE]']`。

- **穷举胜过举例。** 只在行尾切的手写块永远落不到"你"字中间；遍历每个切点的循环可以。
- **固定种子、打印下标。** 红了能知道是哪一刀，`Random(7)` 让随机用例可重放。
- **随机字节是另一种测试。** 模糊测试找崩溃，不找错误答案；把这个测试当契约。
