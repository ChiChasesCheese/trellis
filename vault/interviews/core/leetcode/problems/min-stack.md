---
slug: min-stack
---
## Q
**LC 155 最小栈**｜Easy

设计栈，支持 `push`、`pop`、`top`，并能在常数时间内取到栈中最小元素 `getMin`。

## A
**一句话。** 每格存「值 + 入栈时的最小值」快照，同进同出；哨兵 `(0, inf)` 让空栈的最小值是 `inf`，弹栈后下面那格的快照自动生效。

```python
class MinStack:
    def __init__(self):
        self.st = [(0, inf)]         # 哨兵：空栈的最小值是 inf

    def push(self, val):
        # (值, 到这格为止的最小值)
        self.st.append((val, min(val, self.st[-1][1])))

    def pop(self):
        self.st.pop()

    def top(self):
        return self.st[-1][0]

    def getMin(self):
        return self.st[-1][1]
```

**复杂度。** 时间 每个操作 `O(1)`，空间 `O(n)`。

**易错点。**
- 只用一个变量记最小值：弹出最小值后无法恢复，`push(-2), push(0), push(-3), pop()` 后 `getMin()` 仍是 `-3`。
- 没有哨兵：第一次 `push` 读 `self.st[-1][1]` 抛 `IndexError`；哨兵的值要是 `inf`，写成 `0` 会让正数的最小值变成 `0`。

**追问。**
- 只用 `O(1)` 额外空间？：栈里存 `val - min` 的差值，差值为负说明它是新最小值，弹出时据此还原旧最小值。
- 最大栈 `popMax`（LC 716）？：堆加懒删除，或双向链表加有序结构。
- 还有别的写法吗？：不放哨兵，`push` 里判栈空：`low = min(val, self.st[-1][1]) if self.st else val`，同样 `O(1)`，多一个分支。

**同模式。** LC 716 最大栈、LC 232 用栈实现队列、LC 239 滑动窗口最大值、LC 895 最大频率栈
