---
id: problems-workflow-task-scheduler-cancel-vs-skip
node: problems.components.workflow-task-scheduler
type: qa
step: 4
---
## Q
调度器里"取消一个任务"和"一个任务失败后它的下游怎么办"是两件事，终态为什么要分开？取消运行中的任务怎么处理？怎样遍历后代才不会在很深的依赖链上栈溢出？

## A
**取消是用户的意图，跳过是失败的后果；两个终态不同，统计、重跑和报警都不同。**

| 事件 | 本任务 | 后代 | 重跑时 |
|---|---|---|---|
| 取消根节点 | `cancelled` | `cancelled` | 不重跑 |
| 重试用完 | `failed` | `skipped` | 修好后重跑 |
| 取消运行中的 | 拒绝，返回 `False` | 不动 | 无 |

```mermaid
flowchart TD
    A[cancel a] --> B{a 的状态}
    B -->|pending 或 ready| C[a 变 cancelled]
    B -->|running 或终态| D[返回 False]
    C --> E[走后代]
    E --> F[后代 cancelled]
```

```python
def _spread(self, t, state, reason):          # 迭代，不递归：10 万层的链也不会爆栈
    stack = list(self.users[t])
    while stack:
        u = stack.pop()
        if self.state[u] == PENDING:          # 未完成任务的后代不可能在运行
            self.state[u], self.reason[u] = state, reason
            stack.extend(self.users[u])

def cancel(self, t):
    if self.state[t] not in (PENDING, READY):
        return False                          # 不做"取消一半"
    self.state[t], self.reason[t] = CANCELLED, "cancelled"
    self._spread(t, CANCELLED, f"ancestor {t} cancelled")
    return True
```

- **后代一定是 `pending`**：它们的依赖里有一个没成功，所以没进过堆，不用管堆里的条目
- **堆里留下的墓碑**：被取消的 `ready` 任务的堆条目没有删，弹出时状态不是 `READY` 就丢；堆不能按值删除
- **菱形里的节点**：d 依赖 b 和 c，取消 b 时 d 变 `cancelled`；c 照常成功，`unmet[d]` 从 2 减到 1，永远到不了 0，d 不会进堆；`complete` 里的 `state == PENDING` 判断是第二道保险
- **运行中的任务**：先拒绝；要支持就加一个"请求取消"标志，任务在检查点自己退出，退出后再走一次取消

<details class="pt" markdown="1"><summary>追问</summary>

- 取消叶子会影响祖先吗？不会，只沿出边向下
- 失败后为什么不把后代也设成 `failed`？它们没有运行过，没有错误可看；`skipped` 加原因能直接说明"因为谁"

</details>

**知识点：** 状态机（State Machines）、惰性删除（Lazy Deletion）、递归深度与迭代遍历（Recursion Depth）
