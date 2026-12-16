---
id: fan-out-outcome-object-semaphore-timeout
node: asyncio.gather-wait-timeout
type: qa
step: 10
---
## Q
**并发扇出 · 每个调用一个结果对象，上限、超时、取消各管一层**｜写法

要对 50 个条目各调一次远程接口：同时最多 5 个在途，每个调用 2 秒超时，个别失败不能拖垮其余，调用方最后要知道每个条目是成功还是失败、为什么失败。直接 `gather(*coros)` 再 `try/except` 会丢掉什么？怎样写才既保序又能干净取消？

## A
**要点。** 把"成功还是失败"变成数据：每个调用产出一个 `Outcome(ok, value, error)`，包装函数自己吞掉**业务异常**，所以组里没有任何任务会抛，`TaskGroup` 不会因为一个失败去取消兄弟。上限、超时、取消各用一个原语，层层嵌套。

```mermaid
flowchart TD
  A["TaskGroup 每条一个任务"] --> B["Semaphore 拿名额"]
  B --> C["timeout 只量调用"]
  C --> D{"结果"}
  D -->|"返回"| E["ok=True，带值"]
  D -->|"Exception"| F["ok=False，带类名"]
  D -->|"CancelledError"| G["不拦截，继续抛"]
```

```python
import asyncio
from dataclasses import dataclass
from typing import Any

@dataclass(frozen=True)
class Outcome:
    ok: bool
    value: Any = None
    error: str | None = None                            # repr(异常)：保留原因，调用方能记日志

async def fan_out(fn, items, *, limit=2, timeout=1.0):
    sem = asyncio.Semaphore(limit)
    out = [Outcome(False, error="cancelled")] * len(items)   # 按下标写入；没跑完的槽位不是 None

    async def one(i, item):
        async with sem:                               # 先拿名额，再计时：排队不算超时
            try:
                async with asyncio.timeout(timeout):
                    out[i] = Outcome(True, await fn(item))
            except Exception as e:                    # 不是 BaseException：取消要继续飞
                out[i] = Outcome(False, error=repr(e))

    async with asyncio.TaskGroup() as tg:
        for i, item in enumerate(items):
            tg.create_task(one(i, item))
    return out
```

```python
async def fake(x):                       # 测试替身：不碰网络，不真睡
    if x == "slow": await asyncio.sleep(10)
    if x == "bad": raise ValueError(x)
    await asyncio.sleep(0.01)
    return x.upper()

r = asyncio.run(fan_out(fake, ["a", "slow", "bad", "b"], limit=2, timeout=0.05))
print([(o.ok, o.value, o.error) for o in r])
```

实际输出：

```
[(True, 'A', None), (False, None, 'TimeoutError()'), (False, None, "ValueError('bad')"), (True, 'B', None)]
```

**为什么这样分层。**

- **`Semaphore` 在 `timeout` 外面**：超时只量调用本身；把 `timeout` 套在 `Semaphore` 外面，排队等名额的时间也被算进去，高峰期会出现一批"超时"其实是在排队。
- **`except Exception` 而不是裸 `except` 或 `except BaseException`**：`CancelledError` 从 3.8 起是 `BaseException` 的子类。实测同一个协程在 `t.cancel()` 之后，裸 `except` 的版本"返回 swallowed，`t.cancelled()` 是 False"，`except Exception` 的版本抛出 `CancelledError`、`t.cancelled()` 是 True。吞掉取消，外层的超时和 `TaskGroup` 都失灵。
- **为什么不用 `gather(return_exceptions=True)`**：它也能收集异常，但返回的是混着异常对象和值的列表，调用方要靠 `isinstance` 区分。`Outcome` 让后续逻辑（重试失败的、统计失败率）只看一个字段。
- **要"一个失败就全停"时反过来**：不吞异常，让 `TaskGroup` 取消兄弟，退出时得到 `ExceptionGroup`。这是有意的选择，不是默认。

**测试要点。** 记录同时在途数验证上限（10 个条目、`limit=3`，实测峰值 3）；对外层任务 `cancel()`，断言抛出 `CancelledError` 且没有任务继续跑；用很小的 `timeout` 配合会 `sleep(10)` 的替身，测试秒级跑完。

<details class="pt" markdown="1"><summary>出处</summary>

Python 文档 asyncio Coroutines and Tasks：TaskGroup、timeout（3.11）；asyncio Exceptions：CancelledError 继承 BaseException（3.8 起）；Synchronization Primitives：Semaphore。https://docs.python.org/3/library/asyncio-task.html（2026-12-15 读）

</details>
