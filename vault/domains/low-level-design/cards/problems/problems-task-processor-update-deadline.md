---
id: problems-task-processor-update-deadline
node: problems.components.task-scheduler
type: qa
step: 10
---
## Q
任务处理器要支持 `update_deadline(id, new)`：只能改还没消费的任务。堆里的元组没法原地改，怎么做？已经消费的任务、还在等子任务的父任务，各自怎么处理？

## A
**不改旧条目：每个任务带一个版本号，改一次加一，推一条新条目；弹出时版本号对不上的就是旧条目，丢掉。**

| 任务状态 | `update_deadline` 做什么 | 返回 |
|---|---|---|
| 已消费 | 什么都不改 | `False` |
| 不存在 | 什么都不改 | `False` |
| 在堆里 | 写新截止时间，版本加一，推新条目 | `True` |
| 在等子任务 | 写新截止时间，版本加一，**不推** | `True` |

```python
def update_deadline(self, id, deadline):
    if id in self.consumed or id not in self.deadline:
        return False                      # 已消费的任务不能再改
    self.deadline[id] = deadline
    self.version[id] += 1                 # 堆里的旧条目从此作废
    if not self.subs[id]:                 # 只有已到齐的任务才在堆里
        self._push(id)                    # 推的是当前截止时间和新版本
    return True
```

- **为什么要版本号**：旧条目 `(5, seq, v0, "b")` 和新条目 `(1, seq, v1, "b")` 的 id 相同，只比 id 的话，旧条目会在 5 的位置把 b 又消费一次。比较版本号，或者比较存的截止时间，都能识别
- **等子任务的父任务不推条目**：它没入过堆，推了就绕过"只有到齐才入堆"的规则；子任务消费完时 `_push` 会读到当前的截止时间
- **已消费必须显式拒绝**：`consume` 虽然会丢掉已消费的条目，但不拒绝的话 `update_deadline` 会返回 `True`，调用方以为改成功了，实际什么都没发生
- **代价**：每次更新堆多一个条目，旧条目要等弹到才清掉；更新很频繁时堆会远大于活任务数，墓碑过半就用 `heapify` 重建一次

测试直接钉住这四行：`update` 后顺序变化、消费后 `update` 返回 `False` 且之后 `consume` 不再出现它、等待中的父任务改成最早后仍然排在子任务后面、同一个任务改三次只被消费一次（堆里有四条，三条是旧的）。

<details class="pt" markdown="1"><summary>追问</summary>

- 为什么不用"删掉旧条目再插入"？`heapq` 没有按值删除，找到它要 O(n)；用有序容器（如跳表或平衡树）可以 O(log n) 删，但 Python 标准库没有
- 把截止时间改晚呢？同样推新条目，旧的更早的条目弹出时版本对不上被丢掉，所以改晚和改早是同一段代码

</details>

**知识点：** 惰性删除（Lazy Deletion）、版本号（Versioning）、边界输入（Edge Cases）
