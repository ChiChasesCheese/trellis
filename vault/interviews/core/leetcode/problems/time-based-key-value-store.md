---
slug: time-based-key-value-store
---
## Q
**LC 981 基于时间的键值存储**｜Medium

设计 `TimeMap`：`set(key, value, timestamp)` 存值（时间戳严格递增），`get(key, timestamp)` 返回时间戳不超过它的最新值，没有则返回 `""`。

## A
**一句话。** 每个键存两个并行的递增列表，`set` 直接追加，`get` 在时间戳列表上找第一个 `>= timestamp + 1` 的位置（`lower_bound`），答案是它的前一个。

```python
class TimeMap:
    def __init__(self):
        self.times = defaultdict(list)    # key -> 递增时间戳
        self.values = defaultdict(list)   # key -> 同下标的值

    def set(self, key, value, timestamp):
        self.times[key].append(timestamp)   # 严格递增，天然有序
        self.values[key].append(value)

    def get(self, key, timestamp):
        times = self.times.get(key)       # 不用 []，免得造出空列表
        if not times:
            return ""
        # 开区间 (left, right)：红 = 时间戳 <= timestamp
        left, right = -1, len(times)
        while left + 1 < right:
            mid = (left + right) // 2
            if times[mid] >= timestamp + 1:   # 即 > timestamp
                right = mid          # mid 是蓝
            else:
                left = mid           # mid 是红
        # right 是第一个蓝，前一个才是答案
        return self.values[key][right - 1] if right else ""
```

**复杂度。** 时间 `set` 均摊 `O(1)`，`get` `O(log m)`，空间 `O(S)`。

**易错点。**
- 阈值写成 `>= timestamp`（少了 `+ 1`）：`times=[1,4]` 查 `4` 会落在前面，取到旧值 `"bar"`，应为 `"bar2"`。
- 忘了 `right == 0`：`values[-1]` 是负下标，悄悄返回最后一个值而不是 `""`。
- `get` 里写 `self.times[key]`：`defaultdict` 会为不存在的键造出空列表。

**追问。**
- 时间戳不保证递增？：`set` 用 `insort` 保持有序，插入 `O(m)`；要 `O(log m)` 需平衡树或 `SortedList`。
- 内存吃紧？：只保留最近 `N` 个版本，或把旧版本落盘，内存里留索引。
- 还有别的写法吗？：库函数 `bisect_right(times, timestamp) - 1`，等价，不用手写循环。

**同模式。** LC 1146 快照数组、LC 729 我的日程安排 I、LC 34 在排序数组中查找元素的第一个和最后一个位置、LC 2034 股票价格波动
