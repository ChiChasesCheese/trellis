---
id: fan-out-spoken-answer
node: asyncio.gather-wait-timeout
type: qa
step: 11
---
## Q
**并发扇出 · 面试里被问"并发调 N 个异步调用，要有并发上限、单次超时、部分失败处理和干净取消"，怎么答**｜面试

## A
**按"先讲选择，再讲每层原语，最后讲怎么测"的顺序说，每句话都带一个理由。**

1. **先选失败语义。** "一个失败要不要停全部？"要停：`TaskGroup`（3.11），一个任务抛出非取消异常，兄弟被取消，退出时得到 `ExceptionGroup`。不停：`gather` 默认只把第一个异常抛给调用方，其余继续跑；`return_exceptions=True` 则把异常当结果收集。我会明说选了哪个、为什么。
2. **并发上限用 `Semaphore`。** `async with sem:` 包住调用，同时在途不超过 N；不用"分批 `gather`"，因为一批里最慢的一个会拖住整批。
3. **超时用 `asyncio.timeout()` 套在调用上，放在拿到名额之后。** 这样排队不算超时。`wait_for` 也行，区别是超时后它会先取消内部任务并**等取消完成**才抛 `TimeoutError`，所以实际耗时可能略超设定值。
4. **每个调用返回一个结果对象**（`ok / value / error`）。包装函数只 `except Exception`，所以组里没有任务抛出，调用方拿到按输入顺序排好的结果列表，再决定重试哪些。
5. **取消：`CancelledError` 在下一个 `await` 处抛出，清理放 `finally`，需要时重新抛出，绝不吞。** 裸 `except:` 会吞，这是最常见的坑。
6. **阻塞库（同步 SDK、`requests`、文件读写）用 `asyncio.to_thread`。** 直接在协程里调，整个事件循环卡住，所有并发任务一起变慢。

```mermaid
flowchart TD
  A["选失败语义"] --> B["Semaphore 限并发"]
  B --> C["timeout 限单次"]
  C --> D["Outcome 留结果"]
  D --> E["取消不吞"]
  E --> F["假函数测试"]
```

**面试官可能追问：**

- **"超时之后那个请求还在跑吗？"** 协程被取消，但底层连接上服务端可能已经处理了请求；写操作必须配幂等键，否则重试会重复执行。
- **"`to_thread` 里的线程能被取消吗？"** 实际上不能（文档没有承诺能，本机实测线程里的函数跑完了）：取消只让外层的 `await` 抛错，线程里的函数继续跑；所以同步调用本身要带自己的超时。
- **"1 万个条目怎么办？"** 不要一次创建 1 万个任务再让信号量挡着，内存会涨；改成 N 个 worker 从队列里取，或分块创建。
- **"怎么测？"** 注入一个假的 `fn`，用极小的超时配会长睡的替身；记录峰值在途数断言上限；对外层任务 `cancel()` 断言抛出 `CancelledError`。不碰真网络，不真等。
- **"`gather` 和 `TaskGroup` 里，外层被取消呢？"** 两者都会把取消传给子任务；区别只在子任务自己失败时。

<details class="pt" markdown="1"><summary>出处</summary>

Python 文档 asyncio Coroutines and Tasks（TaskGroup、gather、wait_for、timeout、to_thread）。https://docs.python.org/3/library/asyncio-task.html（2026-12-15 读）

</details>
