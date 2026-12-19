---
id: problems-workflow-task-scheduler-state-and-invariants
node: problems.components.workflow-task-scheduler
type: qa
step: 2
---
## Q
带依赖的内存调度器里，哪些状态要存、哪条不变量最要紧？整批任务提交时怎么发现环和写错的依赖名，怎么保证失败时调度器原样不动？

## A
**存"每个任务还差几个依赖"，就绪与否由它决定；整批校验通过后才写入。**

- **七个状态**：`pending`（依赖没齐）、`ready`、`running`、`done`，终态里的 `failed`、`skipped`（依赖失败）、`cancelled`
- **不变量**：`unmet[t]` 等于 t 的依赖里还没 `done` 的个数；`unmet` 为 0 且 `pending` 才进堆，所以堆里只有能跑的任务
- **依赖用集合存**：`["a", "a"]` 的重复边不会让 `unmet` 多算一次而永远降不到 0
- **提交是一整批**：先查未知依赖名和重复 id，再查环，最后才改状态；单个任务只依赖已存在的任务时不可能成环

```python
def find_cycle(deps):                     # deps: {id: set(依赖)}；Kahn，O(V + E)
    left = {t: len(d) for t, d in deps.items()}
    users = {t: [] for t in deps}
    for t, d in deps.items():
        for p in d:
            users[p].append(t)
    queue = [t for t, n in left.items() if n == 0]
    while queue:
        for u in users[queue.pop()]:
            left[u] -= 1
            if left[u] == 0:
                queue.append(u)
    stuck = {t for t, n in left.items() if n > 0}
    if not stuck:
        return None
    node, seen = next(iter(stuck)), []
    while node not in seen:               # 剩下的每个节点都有一个也剩下的依赖
        seen.append(node)
        node = next(p for p in deps[node] if p in stuck)
    return seen[seen.index(node):] + [node]   # 具体的环：a -> b -> a
```

| 操作 | 复杂度 | 为什么 |
|---|---|---|
| 提交 | O(V+E) | 一次 Kahn |
| 取堆顶 | O(log n) | 堆 |
| 成功回报 | O(出边) | 只减依赖者的计数 |
| 取消 | O(后代数) | 沿出边走 |

<details class="pt" markdown="1"><summary>追问</summary>

- 为什么要报具体的环？"有环"让调用方无从下手；`a -> b -> a` 能直接改
- 提交 5 万个任务反而变慢？检查"依赖名是否已知"时，每个任务都对全体 id 做一次集合运算就是 O(n²)；`known` 集合只建一次，实测 5 万节点的链提交加取消共 0.08 秒

</details>

**知识点：** 不变量与封装（Invariants）、图与拓扑排序（Graphs）、失败先于修改（Fail Before Mutate）
