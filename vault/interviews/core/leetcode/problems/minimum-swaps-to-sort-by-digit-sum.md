---
slug: minimum-swaps-to-sort-by-digit-sum
---
## Q
**LC 3551 数位和排序需要的最小交换次数**｜Medium

互不相同的正整数数组 `nums`，按数位和升序（相等时按值升序）排序，求所需的最少交换次数。

## A
**一句话。** 目标顺序唯一，位置 `i` 与它该去的位置 `k` 用并查集 `merge`，一个连通块就是一个置换环，长 `L` 的环要 `L - 1` 次交换，总数为 `n - uf.cc`。

```python
class UnionFind:
    def __init__(self, n):
        self.fa, self.cc = list(range(n)), n  # cc：连通块数

    def find(self, x):
        if self.fa[x] != x:
            self.fa[x] = self.find(self.fa[x])
        return self.fa[x]

    def merge(self, a, b):
        x, y = self.find(a), self.find(b)
        if x != y:
            self.fa[x] = y
            self.cc -= 1

def min_swaps(nums):              # 置换环 = 连通块
    n = len(nums)
    def key(i):
        return sum(map(int, str(nums[i]))), nums[i]
    order = sorted(range(n), key=key)  # 排序后第 k 位的原下标
    uf = UnionFind(n)
    for k, i in enumerate(order):
        uf.merge(i, k)            # 位置 i 的元素该去 k：同一个环
    return n - uf.cc              # 长 L 的环要 L - 1 次交换
```

**复杂度。** 时间 `O(n log n)`，空间 `O(n)`。

**易错点。**
- 排序键漏掉「数位和相等取较小值」：`[18,43,34,16]` 目标错成 `[43,34,16,18]`，得 `3`，应为 `2`。
- 把错位元素个数当答案：`[18,43,34,16]` 四个位置全错，得 `4`，应为 `2`。
- 答案写成 `uf.cc`（块数）：`[22,14,33,7]` 已有序，应为 `0`，会得 `4`；要用 `n - uf.cc`。

**追问。**
- 还有别的写法吗？：用 `seen` 数组沿目标下标走一遍数环，同样是 `n - 环数`，不需要并查集。
- 为什么要求元素互不相同？：否则目标位置不唯一，要在多种匹配里取环数最多的。
- 为什么每个环恰好 `L - 1` 次？：每次交换最多把一个元素放到位，最后一次同时放好两个。

**同模式。** LC 2471 逐层排序二叉树所需的最少操作数、LC 765 情侣牵手、LC 2459 通过移动项目到空白区域来排序数组
