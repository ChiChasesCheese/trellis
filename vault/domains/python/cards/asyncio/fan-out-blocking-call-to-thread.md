---
id: fan-out-blocking-call-to-thread
node: asyncio.gather-wait-timeout
type: qa
step: 12
---
## Q
**并发扇出 · 其中一个调用是同步库（阻塞的），怎么放进 asyncio 扇出里？超时能取消它吗？**｜写法

扇出的 50 个调用里，有一个第三方 SDK 只有同步接口，内部 `time.sleep` 或阻塞读 socket。直接在协程里调会怎样？用 `asyncio.to_thread` 之后，外层的 `asyncio.timeout` 到点了，线程里的函数停吗？

## A
**要点。** 在协程里直接调阻塞函数，整个事件循环被它占住，所有其他任务一起停。`asyncio.to_thread(fn, *args)` 把它放到线程池里跑，事件循环继续转；但超时和取消只作用在外层的 `await`，**线程里的函数不会被打断，会一直跑完**。

```mermaid
flowchart TD
  A["协程里调阻塞函数"] --> B{"怎么调？"}
  B -->|"直接调"| C["事件循环被占住"]
  B -->|"to_thread"| D["线程池里跑"]
  D --> E["超时：外层 await 抛错"]
  E --> F["线程里的函数仍然跑完"]
```

```python
import asyncio, time

done = []
def blocking(n): time.sleep(n); done.append(n); return n      # 同步库调用

async def main():
    try:
        async with asyncio.timeout(0.05):
            await asyncio.to_thread(blocking, 0.3)
    except TimeoutError: print("timed out; done =", done)
    await asyncio.sleep(0.4)
    print("later; done =", done)
asyncio.run(main())
```

实际输出：

```
timed out; done = []
later; done = [0.3]
```

- **直接调的代价**：同一份测量里，让一个每 10 毫秒 `+1` 的协程和 `to_thread(blocking, 0.1)` 并行，它照常计数；换成直接 `time.sleep(0.1)`，同一时间内它一次都没跑。
- **线程不能被取消**：线程池没有打断线程的办法；超时之后函数还在后台占着线程、副作用照常发生。所以同步调用自己要带超时（socket、SDK 的 `timeout=` 参数），写操作要幂等。
- **线程池有上限**：`to_thread` 用默认线程池，同时在途的阻塞调用多了会排队；扇出时的 `Semaphore` 要同时当作线程数的上限。

<details class="pt" markdown="1"><summary>出处</summary>

Python 文档 asyncio.to_thread 与 Running blocking code：https://docs.python.org/3/library/asyncio-task.html#asyncio.to_thread 、https://docs.python.org/3/library/asyncio-dev.html#running-blocking-code（2026-12-15 读；线程不能被取消是 `concurrent.futures` 线程池的行为，文档未明确承诺，输出为本机实测）。

</details>
