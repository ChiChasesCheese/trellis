---
id: craft-default-forms-6-scales-cycle-detection
node: craft.idioms.default-forms
type: qa
step: 6
---
## Q
**省掉标志变量 · 从“找不到可执行的规则 = 有环”到 Course Schedule 与构建系统**｜写法

计费引擎里“剩下的规则没有一个能先跑”就是依赖成环。LeetCode 的 Course Schedule、构建系统的依赖解析、数据库的死锁检测是同一件事吗？

## A
**要点。** 是同一个判据：每一轮只取“没有未满足依赖”的节点，取完还有剩下的，剩下的节点互相等待，即有环。LLD 里是反复 `next(…, None)` 找 ready，O(n²)，规模小、代码短；LeetCode 里用入度数组和队列（Kahn 算法）做到 O(V+E)，判断 `done` 是否装下了全部节点。

```python
from collections import deque

def order(needs: dict[str, list[str]]) -> tuple[list[str], list[str]]:
    left = {n: len(deps) for n, deps in needs.items()}    # 入度：还差几个依赖
    users = {n: [] for n in needs}                        # 谁依赖 n
    for n, deps in needs.items():
        for d in deps: users[d].append(n)
    ready, done = deque(n for n in needs if left[n] == 0), []
    while ready:
        n = ready.popleft(); done.append(n)
        for u in users[n]:
            left[u] -= 1
            if left[u] == 0: ready.append(u)              # 最后一个依赖刚满足
    return done, [n for n in needs if left[n] > 0]        # 后者非空就是有环

print(order({"税": ["折扣"], "折扣": ["基价"], "基价": []}))
print(order({"基价": [], "折扣": ["税"], "税": ["折扣"], "合计": ["税"]}))
```

实际输出：

```
(['基价', '折扣', '税'], [])
(['基价'], ['折扣', '税', '合计'])
```

**变化。** 规模从几条规则到几万个任务，要从“每轮重新扫描”换成“入度计数 + 就绪队列”：谁变成就绪只在依赖被满足的那一刻发生，不再反复扫描。构建系统（Bazel、Make）、工作流调度（Airflow）、数据库的等待图死锁检测，都是在有向图上找环，只是节点换成任务、事务。

**代价。** 报错时要给出环里有哪些节点，调用方才能修：计费规则的排序把 `pending` 列表放进异常信息（剩下的集合不一定就是环本身，而是环加上依赖它的节点，仍然有助于定位）。

**信号。** 有“先后依赖”的一组东西需要排出一个执行顺序，或需要拒绝有环的配置。
