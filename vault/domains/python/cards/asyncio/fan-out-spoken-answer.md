---
id: fan-out-spoken-answer
node: asyncio.gather-wait-timeout
type: qa
step: 11
---
## Q
**并发扇出 · 面试里被问"并发调 N 个异步调用，要有并发上限、单次超时、部分失败处理和干净取消"，怎么答**｜面试

## A
**先选失败语义，再给每一层一个原语：`Semaphore` 管上限、`timeout` 管单次、结果对象管部分失败、取消不吞；每句话带一个理由。**

1. **失败语义。** 一个失败要不要停全部？要停：`TaskGroup`（3.11），非取消异常让兄弟被取消，退出得 `ExceptionGroup`。不停：`gather` 默认只把第一个异常抛给调用方、其余继续跑；`return_exceptions=True` 把异常当结果收集。明说选了哪个、为什么。
2. **并发上限用 `Semaphore`。** `async with sem:` 包住调用；不用"分批 `gather`"，一批里最慢的一个会拖住整批。
3. **超时用 `asyncio.timeout()`，套在拿到名额之后**，排队不算超时。`wait_for` 也行，但超时后它先取消内部任务并**等取消完成**才抛 `TimeoutError`，实际耗时可能略超设定值。
4. **每个调用返回结果对象**（`ok / value / error`）。包装函数只 `except Exception`，组里没有任务抛出，调用方拿到按输入顺序排好的结果列表，再决定重试哪些。
5. **取消：`CancelledError` 在下一个 `await` 处抛出，清理放 `finally`，需要时重新抛出，绝不吞。** 裸 `except:` 会吞，是最常见的坑。
6. **阻塞库（同步 SDK、`requests`、文件读写）用 `asyncio.to_thread`。** 直接在协程里调会卡住整个事件循环。

```mermaid
flowchart TD
  A["选失败语义"] --> B["Semaphore 限并发"]
  B --> C["timeout 限单次"]
  C --> D["Outcome 留结果"]
  D --> E["取消不吞"]
  E --> F["假函数测试"]
```

**面试官可能追问：**

- **"超时后那个请求还在跑吗？"** 协程被取消，但服务端可能已处理了请求；写操作必须配幂等键，否则重试会重复执行。
- **"`to_thread` 里的线程能取消吗？"** 实际不能（文档没承诺，本机实测线程里的函数跑完了）：取消只让外层 `await` 抛错；同步调用本身要带超时。
- **"1 万个条目？"** 不要一次建 1 万个任务让信号量挡着，内存会涨；改 N 个 worker 从队列取，或分块创建。
- **"怎么测？"** 注入假 `fn`，极小超时配会长睡的替身；记录峰值在途数断言上限；对外层任务 `cancel()` 断言抛 `CancelledError`。不碰真网络，不真等。
- **"外层被取消，`gather` 和 `TaskGroup` 有何不同？"** 都把取消传给子任务；区别只在子任务自己失败时。

<details class="pt" markdown="1"><summary>出处</summary>

Python 文档 asyncio Coroutines and Tasks（TaskGroup、gather、wait_for、timeout、to_thread）。https://docs.python.org/3/library/asyncio-task.html（2026-12-15 读）

</details>
