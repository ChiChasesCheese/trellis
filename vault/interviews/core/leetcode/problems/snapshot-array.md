---
slug: snapshot-array
---
## Q
**LC 1146 快照数组**｜Medium

实现 `SnapshotArray(length)`，支持 `set(index, val)`、`snap()`（返回快照号）和 `get(index, snap_id)`（取该快照时的值）。初始全为 `0`。

## A
**一句话。** 不复制数组，每个下标存「(快照号, 值)」历史，`get` 在历史里找第一个快照号 `>= snap_id + 1` 的记录（`lower_bound`），答案是它的前一条。

```python
class SnapshotArray:
    def __init__(self, length):
        self.snap_id = 0
        # 每个下标一条历史，初值 0 记在快照 0
        self.history = [[(0, 0)] for _ in range(length)]

    def set(self, index, val):
        hist = self.history[index]
        if hist[-1][0] == self.snap_id:   # 同一快照期：覆盖
            hist[-1] = (self.snap_id, val)
        else:
            hist.append((self.snap_id, val))

    def snap(self):
        self.snap_id += 1
        return self.snap_id - 1

    def get(self, index, snap_id):
        hist = self.history[index]
        # 开区间 (left, right)：红 = 快照号 <= snap_id
        left, right = -1, len(hist)
        while left + 1 < right:
            mid = (left + right) // 2
            if hist[mid][0] >= snap_id + 1:   # 第一个快照号 > snap_id
                right = mid          # mid 是蓝
            else:
                left = mid           # mid 是红
        return hist[right - 1][1]    # 最后一个红；hist[0] 快照号 0，必为红
```

**复杂度。** 时间 `set`、`snap` 为 `O(1)`，`get` 为 `O(log k)`，空间 `O(length+写入次数)`。

**易错点。**
- `snap` 复制整个数组：`50000×50000` 个整数，内存爆炸。
- 阈值写成 `>= snap_id`（少了 `+ 1`）：`set(0,5)`、`snap`、`set(0,6)`、`snap`，`get(0,1)` 应为 `6`，会得 `5`。
- 没有初始记录：从未写过的下标历史为空，取 `[-1]` 出错。

**追问。**
- 下标范围很大？：`history` 改成 `defaultdict`，只为写过的下标建历史，`get` 无记录返回 `0`。
- 同模式的键值版（LC 981）？：键换字符串、快照号换时间戳，同样「每键一份有序历史 + 二分」。
- 还有别的写法吗？：库函数 `bisect_right(hist, snap_id, key=...) - 1`，等价，但要 Python 3.10+ 才有 `key`。

**同模式。** LC 981 基于时间的键值存储、LC 2034 股票价格波动、LC 146 LRU 缓存、LC 432 全 O(1) 的数据结构
