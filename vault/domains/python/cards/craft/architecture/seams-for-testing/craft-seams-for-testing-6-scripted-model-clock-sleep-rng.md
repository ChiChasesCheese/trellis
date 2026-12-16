---
id: craft-seams-for-testing-6-scripted-model-clock-sleep-rng
node: craft.architecture.seams-for-testing
type: qa
step: 6
---
## Q
**测试接缝 · 测一个调模型的循环：没有网络、不真睡、随机可复现**｜架构

一个函数调用模型，遇到"过载"错误时按指数退避加抖动（jitter，随机错开等待时间）重试。直接测它要等几秒真实的 `sleep`，抖动的随机值每次不同，模型本身还要联网。怎样改成三个都由测试控制，并且断言重试的次数和等待时间？

## A
**要点。** 把三个外部依赖都变成**参数**：模型是一个可调用对象，`sleep` 是一个异步函数，随机源是一个 `random.Random` 实例。生产里用默认值（真实的），测试里给替身：模型换成按顺序回复的 `AsyncMock(side_effect=[…])`（列表里的异常项会被抛出，值项会被返回），`sleep` 换成只记录参数的函数，随机源换成固定种子。三者合起来，测试在毫秒内跑完，断言的是确定的值。

```mermaid
flowchart TD
  A["生产：真实依赖"] --> C["call_with_retry"]
  B["测试：三个替身"] --> C
  C --> D["断言调用次数"]
  C --> E["断言等待区间"]
```

```python
import asyncio, random
from unittest.mock import AsyncMock

class Overloaded(Exception): ...

async def call_with_retry(model, msgs, *, sleep=asyncio.sleep, rng=random.Random(), retries=3, base=1.0):
    delays = []
    for attempt in range(retries + 1):
        try: return await model(msgs), delays
        except Overloaded:
            if attempt == retries: raise
            d = base * 2 ** attempt * (0.5 + rng.random() / 2)    # 指数退避 × [0.5, 1) 的抖动
            delays.append(d); await sleep(d)                        # 睡多久由注入的 sleep 决定
```

```python
async def test():
    slept = []
    async def fake_sleep(d): slept.append(d)                        # 不真睡，只记下
    model = AsyncMock(side_effect=[Overloaded(), Overloaded(), {"text": "ok", "tool_calls": []}])
    out, delays = await call_with_retry(model, [], sleep=fake_sleep, rng=random.Random(42))
    assert out["text"] == "ok" and model.await_count == 3           # 失败两次，第三次成功
    assert slept == delays and len(slept) == 2
    assert 0.5 <= slept[0] <= 1.0 and 1.0 <= slept[1] <= 2.0        # 区间断言：不依赖具体随机值
    m2 = AsyncMock(side_effect=[Overloaded(), {"text": "x", "tool_calls": []}])
    _, d2 = await call_with_retry(m2, [], sleep=fake_sleep, rng=random.Random(42))
    assert d2[0] == delays[0]                                       # 同一个种子 → 同一个延迟
    m3 = AsyncMock(side_effect=Overloaded())
    try: await call_with_retry(m3, [], sleep=fake_sleep, rng=random.Random(1), retries=2)
    except Overloaded: assert m3.await_count == 3                   # 重试用尽后向外抛
asyncio.run(test())
```

测试在 Python 3.14 上通过，没有任何真实等待。

**为什么这样做。**

- **注入而不是 patch**：`patch("asyncio.sleep")` 绑的是函数内部用了哪个全局名；参数是对外接口，实现怎么重构测试都不用改（实现换成别的等待函数，patch 就悄悄失效，测试变成真睡）。
- **为什么随机源也要注入**：`random.random()` 用的是全局状态；测试之间互相影响，失败了无法复现。传一个 `Random(42)` 实例，同一个种子永远得到同一串数。
- **断言区间而不是具体数字**：抖动的公式以后可以改，只要仍在 `[0.5, 1) × 退避` 之内；把 0.8197… 写进断言，改一次公式就红。种子固定的作用是**失败可复现**，不是让你断言魔法数。
- **`side_effect` 用列表**：列表里的异常实例会被抛出，值会被返回，按顺序消耗；列表耗尽后再调用会抛 `StopAsyncIteration`，所以"多调了一次"会立刻变成测试失败。
- **`AsyncMock` 的 `await_count`** 数的是被 await 的次数，比 `call_count` 更接近"真的执行了几次"。

**易错。** 默认值 `rng=random.Random()` 在函数定义时创建一次，所有不传参数的调用共享它；这对生产没问题，但别让测试依赖它。时钟同理：超时、过期用注入的 `clock()`，不要在循环里调 `time.monotonic()`。

<details class="pt" markdown="1"><summary>出处</summary>

Python 文档 unittest.mock：AsyncMock、side_effect 为可迭代对象或异常、await_count。https://docs.python.org/3/library/unittest.mock.html#unittest.mock.AsyncMock（2026-12-15 读）；random.Random 实例与种子：https://docs.python.org/3/library/random.html

</details>
