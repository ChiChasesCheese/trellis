---
id: problems-lru-cache-production-review-checklist
node: problems.components.lru-cache
type: qa
step: 9
---
## Q
要求"生产质量的 Python LRU 缓存：线程安全、错误处理、复杂度写在注释里"，限时内你交出什么？评审时面试官会逐条看哪几处？

## A
**哈希加访问顺序做到 O(1)，一把锁罩住每个公开方法，构造时拒绝坏容量，缺失的键是正常结果而不是异常。**

```python
import threading
from collections import OrderedDict
class LRUCache:
    # O(1) get/put/len；每次调用一把锁；get 会写（移到最近），所以读也要锁
    def __init__(self, capacity):
        if type(capacity) is not int or capacity < 1:        # True 也是 int：一并拒绝
            raise ValueError(f"capacity must be an int >= 1, got {capacity!r}")
        self._cap, self._data, self._lock = capacity, OrderedDict(), threading.Lock()
    def get(self, key, default=None):                        # 未命中是正常结果：不抛异常
        hash(key)              # move_to_end 会把不可哈希的键变成 KeyError，被当成静默未命中
        with self._lock:
            try:
                self._data.move_to_end(key)
            except KeyError:
                return default
            return self._data[key]
    def put(self, key, value):
        with self._lock:
            self._data[key] = value                          # 覆盖不增加条目
            self._data.move_to_end(key)
            if len(self._data) > self._cap:
                self._data.popitem(last=False)               # 淘汰最久未用的
    def __len__(self):
        with self._lock:
            return len(self._data)
```

评审逐条看：

- **容量**：`0`、负数、`1.5`、`True` 在构造时抛 `ValueError`；不然 `capacity=0` 的缓存每次 `put` 后立刻清空，没有任何报错
- **缺失键**：`get` 返回默认值；用 `None` 当默认会和"存了 `None`"混在一起，调用方需要区分时传自己的哨兵对象
- **不可哈希的键**：`OrderedDict.move_to_end([])` 抛的是 `KeyError`，不加 `hash(key)` 就变成一次静默的未命中，错误被吞了
- **锁的范围**：只包字典操作，里面没有加载、没有回调；`len` 也要锁，否则能读到淘汰到一半的状态

三条钉住它的测试：

```python
def test_capacity_one():
    c = LRUCache(1); c.put("a", 1); c.put("b", 2)
    assert c.get("a") is None and c.get("b") == 2 and len(c) == 1
def test_missing_and_bad_input():
    c = LRUCache(2); assert c.get("x") is None and c.get("x", 0) == 0
    for bad in (0, -1, 1.5, True): pytest.raises(ValueError, LRUCache, bad)
    pytest.raises(TypeError, c.get, [])
def work(c, n):
    for i in range(2000):
        c.put((n, i % 20), i); c.get((n, (i + 3) % 20))
def test_concurrent():                                       # 8 线程各 2000 次 put 加 get
    c = LRUCache(8); ts = [threading.Thread(target=work, args=(c, n)) for n in range(8)]
    [t.start() for t in ts]; [t.join() for t in ts]; assert len(c) <= 8
```

<details class="pt" markdown="1"><summary>追问</summary>

- 为什么不用读写锁？`get` 会移动条目，没有纯读操作
- 锁成为瓶颈时？按键哈希分片，每片一把锁；代价是淘汰顺序变成片内的 LRU
- `functools.lru_cache` 能直接用吗？能，但它缓存的是函数调用，不能单独读写、删除某个键

</details>

**知识点：** 线程安全结构的写法（Thread-Safe Structures）、错误处理（Error Handling）、复杂度分析（Complexity）
