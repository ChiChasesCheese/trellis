---
id: craft-dependency-graph-cycle-detection-7-async-shell-over-scheduler
node: craft.patterns.dependency-graph-cycle-detection
type: qa
step: 7
---
## Q
**依赖图与环检测 · 在纯状态调度器外面套一层很薄的异步外壳，并发上限放在这里**｜模式

有一个纯状态的调度器，方法是 `ready()`（现在能开始的任务）、`start(k)`、`succeed(k)`、`fail(k)`（把传递依赖者标为跳过）、`finished()`。怎样用 `asyncio` 并发执行任务，最多同时 `limit` 个，并且发现死锁？

## A
**要点。** 外壳只做四件事：问调度器要 `ready()`，启动任务（不超过 `limit`），`asyncio.wait(FIRST_COMPLETED)` 等任意一个完成，把成功或失败告诉调度器。逻辑都在调度器里，外壳十几行，几乎没有可错的地方。

```mermaid
flowchart TD
  A["ready 的任务"] --> B["启动，不超 limit"]
  B --> C["wait：任一完成"]
  C --> D{"成功？"}
  D -->|"是"| E["succeed"]
  D -->|"否"| F["fail：跳过依赖者"]
  E --> A
  F --> A
```

```python
import asyncio

async def run(deps, work, limit=2):
    sch, running = Scheduler(deps), {}
    try:
        while not sch.finished():
            for k in sch.ready():
                if len(running) >= limit: break
                sch.start(k); running[asyncio.create_task(work(k))] = k
            if not running: raise RuntimeError("deadlock: unfinished tasks but none ready (cycle?)")
            done, _ = await asyncio.wait(running, return_when=asyncio.FIRST_COMPLETED)
            for t in done:
                k = running.pop(t)
                sch.fail(k) if t.cancelled() or t.exception() else sch.succeed(k)   # 自己取消的任务也算失败
    finally:                                               # 外层被取消或出错：不留孤儿任务
        for t in running: t.cancel()
        await asyncio.gather(*running, return_exceptions=True)
    return sch.state
```

外壳测四件事（`Scheduler` 即问题里描述的纯状态机）：`b` 抛异常时最终状态是 `{'a': 'done', 'b': 'failed', 'c': 'done', 'd': 'skipped', 'e': 'done'}`；8 个独立任务、`limit=3` 时同时在途的峰值实测是 3；两个任务互相依赖时抛出 `deadlock: unfinished tasks but none ready (cycle?)`；对外层任务 `cancel()` 后，所有子任务都已取消（实测存活 0 个），某个任务自己抛 `CancelledError` 时只把它标成失败。

- **`FIRST_COMPLETED`**：任何一个完成就回去问调度器，新变为 ready 的任务立刻启动，不等同一批的其他任务。
- **`limit` 在外壳里**：并发上限是资源策略，不是依赖关系的一部分，调度器不需要知道它。
- **死锁兜底**：有未完成任务但没有在途任务，说明剩下的任务永远不会 ready（环）；抛错而不是卡住。
- **取消**：`finally` 先取消在途子任务再等它们收尾；`t.cancelled()` 要先于 `t.exception()` 判断，否则后者会抛。

<details class="pt" markdown="1"><summary>出处</summary>

Python 文档 asyncio.wait（FIRST_COMPLETED）与 Task.exception()：https://docs.python.org/3/library/asyncio-task.html#asyncio.wait （2026-12-15 读）。示例在 Python 3.14 上运行验证。

</details>
