---
slug: find-median-from-data-stream
---
## Q
**LC 295 数据流的中位数**｜Hard

设计 `MedianFinder`：`addNum` 加入一个数，`findMedian` 返回当前所有数的中位数。

## A
**一句话。** 对顶堆：大根堆 `l` 存较小的一半，小根堆 `r` 存较大的一半，`l` 与 `r` 一样大或多一个；加数先过对面堆再搬回来，中位数在两个堆顶。

```python
class MedianFinder:
    def __init__(self):
        self.l, self.r = [], []   # l 最大堆（*_max），r 最小堆；始终 len(l) == len(r) 或 len(r) + 1

    def addNum(self, num):
        l, r = self.l, self.r
        if len(l) == len(r):
            heappush_max(l, heappushpop(r, num)) # 过右堆，最小搬左
        else:
            heappush(r, heappushpop_max(l, num)) # 过左堆，最大搬右

    def findMedian(self):
        l, r = self.l, self.r
        if len(l) > len(r):               # 奇数个，中位数就是 l 的堆顶
            return l[0]
        return (l[0] + r[0]) / 2
```

**复杂度。** `addNum` 为 `O(log n)`，`findMedian` 为 `O(1)`，空间 `O(n)`。

**易错点。**
- 轮流往两个堆里放，不经过对面堆中转：`5,1,3` 得 `5.0`，应为 `3.0`。
- `l` 漏写 `_max`，当成小根堆用：依次加入 `1, 2, 2` 得 `1`，应为 `2`。
- 偶数个取平均写成整除：`1, 2` 得 `1`，应为 `1.5`。

**追问。**
- 要第 `p` 百分位数？：两堆大小比例固定成 `p : (100-p)`，加数后按比例搬堆顶。
- 还有别的写法吗？：每次都先压进大根堆、搬到小根堆，再按大小关系回搬，多一步平衡，思路相同。
- 滑动窗口中位数（LC 480）？：还要删除，用两堆加延迟删除，或有序列表。

**同模式。** LC 480 滑动窗口中位数、LC 703 数据流中的第 K 大元素、LC 502 IPO、LC 23 合并 K 个升序链表
