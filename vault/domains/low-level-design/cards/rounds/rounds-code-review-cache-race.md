---
id: rounds-code-review-cache-race
node: rounds.code-review
type: qa
step: 2
---
## Q
评审题：一个多线程共用的缓存，流程是"查缓存，命中就返回；未命中就做一次昂贵的计算，存起来再返回"。多个线程同时调用会出什么问题？锁该加在哪一行，锁得太宽会怎样？并发读写 Python 的 dict，读到的是旧值还是新值？

## A
**单次 dict 读写是原子的，所以读到的是旧值或新值，不会读到坏值；坏的是"查、算、存"这一串，它不是原子的。**

```python
class BadCache:
    def __init__(self, compute): self._compute, self._d = compute, {}
    def get(self, key):
        if key in self._d:                    # 检查
            return self._d[key]
        value = self._compute(key)            # 两个线程都走到这里：算两次
        self._d[key] = value                  # 谁后写谁赢，可能是两个不同的值
        return value
```

- **发现 1，重复计算**：16 个线程同时查同一个冷键，计算会被调用不止一次，实测 16 个线程各查一次（计算 10 毫秒）时调用次数大于 1；计算不是纯函数时，存下的是后写的那个值
- **关于 dict**：全局解释器锁（GIL）保证一次 `d[k] = v` 不会被打断，读到的要么是旧值要么是新值；"没问题"的错觉来自这里，却保证不了组合
- **发现 2，锁的位置**：锁只罩住"查与登记"，不罩计算；登记者在锁外算，别的线程等同一个 `Future`（一个"稍后有结果"的对象）
- **发现 3，锁太宽**：把计算也放进锁里，同一个键只算一次，但所有键都排队，一个慢键挡住全部
- **发现 4，无界与异常**：加容量上限；计算抛异常时删掉登记，等待者拿到同一个异常，下一次请求重新算
- **提醒**：GIL 让测试里的竞争很难复现；free-threaded 构建（3.13t 起）会把它暴露出来，所以要靠推理和放大测试，不要靠"跑了没出错"

```python
def get(self, key):
    with self._lock:                          # 锁只罩住"查与登记"，不罩计算
        fut = self._d.get(key)
        mine = fut is None
        if mine:
            fut = self._d[key] = Future()
    if mine:
        try:
            fut.set_result(self._compute(key))            # 在锁外算
        except BaseException as e:
            with self._lock:
                if self._d.get(key) is fut:               # 只删自己登记的
                    del self._d[key]                      # 异常不缓存
            fut.set_exception(e)
    return fut.result()                       # 别的线程等同一个 Future
```

```mermaid
flowchart TD
    A[get 键] --> B{锁内查登记}
    B -->|已有 Future| C[等它的结果]
    B -->|没有| D[登记 Future]
    D --> E[锁外计算]
    E --> F[设置结果]
    F --> C
```

测试：16 个线程查同一个键，计算只调用一次且所有线程拿到同一个值；第一次计算抛异常后，下一次 `get` 重新计算成功；一个慢键运行时，另一个键的 `get` 在 0.1 秒内返回。

<details class="pt" markdown="1"><summary>追问</summary>

- "怎么保证只算一次"：同一个键同一时刻只有一个登记者，其余等它的 `Future`
- 为什么不直接用 `functools.lru_cache`？它保证结构不坏，但文档写明函数可能被多次调用
- 淘汰一个正在计算的键怎么办？等待者手里已有 `Future`，不受影响；异常清理时要核对登记的是不是自己的那个

</details>

**知识点：** 代码评审（Code Review）、竞态条件（Race Conditions）、线程安全结构的写法（Thread-Safe Structures）
