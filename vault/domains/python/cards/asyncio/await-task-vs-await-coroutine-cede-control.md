---
id: await-task-vs-await-coroutine-cede-control
node: asyncio.event-loop
type: qa
source: python-docs
---
## Q
`await some_task`（`Task` 对象）和 `await some_coro()`（协程对象）在是否让出控制权给事件循环上有什么区别？

## A
`await task` 会把控制权真正交还给事件循环：循环可以先去运行其它任务，等该 task 完成后再恢复当前协程。而 `await coroutine`（协程对象本身，未包装成 Task）本身不会把控制权交给事件循环：协程体在当前任务里立刻开始执行，就像直接调用一个函数。只有它内部真的挂起时（比如 `await asyncio.sleep(0)`），其它任务才能插进来运行；一路不挂起，其它任务就一直等着。
