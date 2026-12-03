---
slug: my-calendar-i
---
## Q
**LC 729 我的日程安排表 I**｜Medium

`book(start, end)` 在半开区间 `[start, end)` 不与已有日程重叠时加入并返回 `true`，否则返回 `false`。

## A
**一句话。** 值域 `[0, 10^9)` 上的动态开点线段树：`hit` 查 `[start, end)` 是否与已占用相交，不相交才 `add`；只有路径上的节点存在，整段被占的节点记进 `full`。

```python
class MyCalendar:                 # 值域 [0, 10^9)
    def __init__(self):
        self.busy = set()         # 动态开点：只记有用的节点
        self.full = set()         # 整段都被占的节点

    def hit(self, o, lo, hi, l, r):  # [l, r) 与已占用相交？
        if r <= lo or hi <= l or o not in self.busy:
            return False
        if o in self.full or (l <= lo and hi <= r):
            return True
        mid = (lo + hi) // 2      # 孩子下标 2o、2o+1
        return (self.hit(2 * o, lo, mid, l, r) or
                self.hit(2 * o + 1, mid, hi, l, r))

    def add(self, o, lo, hi, l, r):
        self.busy.add(o)
        if l <= lo and hi <= r:
            self.full.add(o)
            return
        mid = (lo + hi) // 2
        if l < mid:
            self.add(2 * o, lo, mid, l, r)
        if mid < r:
            self.add(2 * o + 1, mid, hi, l, r)

    def book(self, startTime, endTime):
        if self.hit(1, 0, 10**9, startTime, endTime):
            return False          # 先查再加：失败不留痕迹
        self.add(1, 0, 10**9, startTime, endTime)
        return True
```

**复杂度。** 时间 每次 `book` `O(log 值域)`，空间 `O(n log 值域)`。

**易错点。**
- 当成闭区间：`[10,20)` 与 `[20,30)` 被判冲突，应为 `true`，不相交要用 `r <= lo or hi <= l`。
- 漏掉 `full` 的短路：`book(10,20)` 后 `book(12,15)` 应为 `false`，整段已占的节点没有孩子，往下找会误判为空而得 `true`。
- 先 `add` 再判断：`book(10,20)`、`book(15,25)`（失败）后，`book(22,25)` 应为 `true`，失败的预订留下痕迹会得 `false`。

**追问。**
- 还有别的写法吗？：已接受日程互不重叠，用有序的 `starts`、`ends` 两个列表，`bisect_left(starts, end)` 找位置，只和前一个日程比结束时间，更短，`insert` 搬移 `O(n)`。
- 要支持重叠计数（LC 731 / 732）？：节点存最大重叠数和懒标记，`add` 时区间加一。

**同模式。** LC 731 我的日程安排表 II、LC 732 我的日程安排表 III、LC 56 合并区间、LC 253 会议室 II
