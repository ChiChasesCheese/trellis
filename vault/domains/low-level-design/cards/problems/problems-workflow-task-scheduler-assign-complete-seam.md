---
id: problems-workflow-task-scheduler-assign-complete-seam
node: problems.components.workflow-task-scheduler
type: qa
step: 3
---
## Q
调度器没有线程，worker 怎么领任务、报结果？执行器抛了异常、超时了，或者一份来自旧尝试的迟到回报，调度循环要怎么处理？

## A
**`assign` 领、`complete` 报，执行器的异常在 `step` 里全部变成一次"失败的尝试"。**

```mermaid
flowchart TD
    A[assign] --> B[堆顶 ready]
    B --> C[running]
    C --> D{execute}
    D -->|ok| E[complete 成功]
    D -->|异常或超时| F[complete 失败]
    E --> G[依赖者减一]
    F --> H[退避或 failed]
```

```python
def assign(self, worker):                     # worker 只是标签，没有线程
    now = self.clock()
    while self.delayed and self.delayed[0][0] <= now:
        _, _, t = heapq.heappop(self.delayed)
        if self.state[t] == READY:            # 等待期间可能已被取消
            self._ready(t)
    while self.ready:
        _, _, t = heapq.heappop(self.ready)
        if self.state[t] == READY:            # 其余都是墓碑，丢掉
            self.state[t] = RUNNING
            self.attempts[t] += 1
            return t, self.attempts[t]        # 尝试号就是围栏令牌
    return None
```

```python
def step(self, execute, worker="w0"):         # 执行器的接缝：异常到此为止
    got = self.assign(worker)
    if got is None:
        return None
    t, attempt = got
    try:
        execute(t)
        ok, why = True, ""
    except TimeoutError:
        ok, why = False, "timeout"            # 超时是自己的失败原因
    except Exception as e:                    # 任务的 bug 不能带垮循环
        ok, why = False, f"error: {e!r}"
    self.complete(t, attempt, ok, why)        # 放在 try 外：自己的 bug 不能被记成任务错误
    return t
```

- **`complete` 先验令牌**：状态不是 `running` 或尝试号不等于当前值，直接返回 `False`；迟到的旧回报改不了新尝试的结果（`attempt + 1` 的回报在测试里被忽略）
- **失败不立刻重试**：未用完次数时状态仍是 `READY`，条目放进按到期时间排的延迟堆，到点由 `assign` 移回就绪堆；退避是 `delay_for(attempt)` 这个纯函数，`delay_for` 取 1 秒、2 秒时，测试把时钟拨到 0、1、3，调用时刻正好是 `[0, 1, 3]`
- **只捕获 `Exception`**：`KeyboardInterrupt` 要能终止进程
- **锁**：要线程安全时，一把锁包住 `assign`、`complete`、`cancel` 的整个方法体，`execute(t)` 在锁外；持锁执行任务，慢任务会挡住所有 worker

<details class="pt" markdown="1"><summary>追问</summary>

- `assign` 为什么返回尝试号？它是后面持久化或多进程时的围栏令牌，现在内存版就用它挡迟到回报
- 超时由谁实现？执行器（子进程或带截止时间的调用）负责在时限到时抛 `TimeoutError`；调度器只负责把它记成一次失败

</details>

**知识点：** 状态机（State Machines）、依赖注入与可测试性（Injection）、重试与退避（Retry & Backoff）
