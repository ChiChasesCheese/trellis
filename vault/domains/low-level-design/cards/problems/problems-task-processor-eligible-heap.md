---
id: problems-task-processor-eligible-heap
node: problems.components.task-scheduler
type: qa
step: 9
---
## Q
面试官说：实现一个任务处理器，`add_task(id, deadline, subtasks)` 加任务，`consume()` 返回截止时间最早的、还没被消费的任务；有子任务的父任务，必须等所有子任务都被消费后才能被消费。你怎么答？

## A
**一句话：堆里只放"已经到齐"的任务；每个父任务记一个"还差几个子任务"，消费子任务时给父任务减一，减到 0 才入堆。**

按说话的顺序：

- **问清三件事**：`consume` 在没有可消费任务时返回什么（`None`）；子任务可以晚于父任务到达吗；截止时间相同谁先（先到的先出）
- **堆的键是 `(deadline, seq)`**：`seq` 是自增的到达序号，元组比较永远不会落到任务对象上
- **关键规则**：任务入堆的条件是未消费的子任务数为 0。有子任务的父任务根本不在堆里，所以堆顶永远能直接消费，不用边弹边检查
- **反向边**：`parents[child]` 存依赖它的父任务，消费 child 时只遍历这一个集合
- **子任务用集合存**：`["d", "d"]` 的重复边不会让计数多算而永远降不到 0；已经消费过的子任务不计入
- **复杂度**：`add_task` 和 `consume` 各 O(log n) 加上边数；这个界成立的前提是环检测只在必要时做（代价见追问）

```mermaid
flowchart TD
    A[add_task] --> B{有未消费子任务}
    B -->|没有| C[入堆]
    B -->|有| D[登记反向边等待]
    E[consume] --> F[弹出堆顶]
    F --> G[父任务计数减一]
    G -->|到 0| C
```

```python
def add_task(self, id, deadline, subtasks=()):
    pending = {s for s in subtasks if s not in self.consumed}
    self._check_cycle(id, pending)            # 先查环，再改任何状态
    self.deadline[id], self.version[id] = deadline, 0
    self.seq[id] = next(self.counter)
    self.subs[id] = pending                   # 还差哪些子任务
    for s in pending:
        self.parents.setdefault(s, set()).add(id)
    if not pending:                           # 到齐才入堆
        self._push(id)

def consume(self):
    while self.heap:
        d, _, v, id = heapq.heappop(self.heap)
        if id in self.consumed or v != self.version[id]:
            continue                          # 改过截止时间留下的旧条目
        self.consumed.add(id)
        for p in self.parents.get(id, ()):
            self.subs[p].discard(id)
            if not self.subs[p]:
                self._push(p)                 # 最后一个子任务消费完
        return id
    return None
```

<details class="pt" markdown="1"><summary>追问</summary>

- 为什么不让父任务也进堆、弹出时再检查？堆顶是被挡住的父任务时要把它放回去，下一个也可能被挡，最坏每次 `consume` 扫完整个堆
- `consume` 返回 `None`，是没任务还是都被挡住？调用方分不清就加一个 `pending_count()`；规格没说时先问
- 环检测的代价？只有任务已经被别人依赖时才可能成环，才需要沿子任务边走一遍（最坏 O(V+E)）；子任务先到、父任务后到的常见顺序里，新任务还没有人依赖，不用走
- 最坏复杂度？一个任务有 k 个父任务，消费它做 k 次减一，总和是边数，均摊下来每条边只付一次

</details>

**知识点：** 堆与优先队列（Priority Queue）、拓扑排序的计数形式（Kahn）、不变量（Invariants）
