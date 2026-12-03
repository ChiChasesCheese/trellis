---
slug: partition-to-k-equal-sum-subsets
---
## Q
**LC 698 划分为k个相等的子集**｜Medium

能否把 `nums`（长度 `<= 16`）分成 `k` 个非空子集，且和都相等？

## A
**一句话。** 状压 DP：`f[mask]` 是用掉 `mask` 里的数后当前桶的已装量（`-1` 不可达），装满就清零开新桶。

```python
def can_partition_k_subsets(nums, k):
    s = sum(nums)
    if s % k:
        return False
    t = s // k                       # 每个桶的目标和
    nums.sort()
    if nums[-1] > t:
        return False
    n = len(nums)
    f = [-1] * (1 << n)              # 当前桶已装量，-1 不可达
    f[0] = 0
    for mask in range(1 << n):
        if f[mask] < 0:
            continue
        for i, x in enumerate(nums):
            if f[mask] + x > t:
                break                # 升序：后面的更放不下
            if mask >> i & 1 == 0 and f[mask | 1 << i] < 0:
                f[mask | 1 << i] = (f[mask] + x) % t  # 满则清零
    return f[-1] == 0
```

**复杂度。** 时间 `O(n·2^n)`，空间 `O(2^n)`。

**易错点。**
- 不检查 `sum % k`：`[1,1,1,1,1,1]`, `k=4`，`t` 取整成 `1`，错返回 `true`。
- 用 `0` 表示不可达：`0` 是合法状态（空桶或刚装满），要用 `-1`。
- 大数优先一桶一桶贪心装：`[2,2,2,2,3,3]`, `k=2`，先装 `3+3` 失败，实际 `{3,2,2}` 两组可行。

**追问。**
- 回溯怎么写？：数降序，逐个放进桶；同层相同的桶当前和只试一次，剪枝后常数小。
- 要输出划分？：多存 `parent[mask]`（最后加入的数），从全集往回走，桶清零处断开。

**同模式。** LC 416 分割等和子集、LC 473 火柴拼正方形、LC 1723 完成所有工作的最短时间、LC 2305 公平分发饼干
