---
slug: maximum-and-sum-of-array
---
## Q
**LC 2172 数组的最大与和**｜Hard

`n` 个整数 `nums` 和 `numSlots` 个篮子（编号 `1` 到 `numSlots`，每个篮子至多放 `2` 个数，`2 · numSlots >= n`）。一个放置方案的"与和"是每个数与其所在篮子编号按位与之和。求最大与和。

## A
**一句话。** 三进制状压：每个篮子装了 `0/1/2` 个数，`dfs(mask)` 是该装法下（共放了 `i` 个数，`i` 为各位之和）前 `i` 个数的最大与和，最后一个数 `nums[i - 1]` 放进了哪个非空的篮子，就从少放它的状态转来。

**① 记忆化搜索。**

```python
def maximum_and_sum(nums, num_slots):
    n = len(nums)
    size = 3 ** num_slots
    cnt = [0] * size                   # cnt[mask]：各三进制位之和 = 已放个数
    for mask in range(1, size):
        cnt[mask] = cnt[mask // 3] + mask % 3

    @cache
    def dfs(mask):                     # 装法为 mask 的最大与和
        i = cnt[mask]
        if i == 0:
            return 0                   # 一个都没放
        res, p = 0, 1
        for slot in range(1, num_slots + 1):
            if mask // p % 3:          # nums[i - 1] 放在篮子 slot
                res = max(res, dfs(mask - p) + (nums[i - 1] & slot))
            p *= 3
        return res
    return max(dfs(mask) for mask in range(size) if cnt[mask] == n)
```

**② 递推。** `dfs(mask)` 换成 `f[mask]`，出口 `f[0] = 0`；`mask - p` 比 `mask` 小，从小到大填；放了超过 `n` 个数的 `mask` 跳过。

```python
def maximum_and_sum(nums, num_slots):
    n = len(nums)
    size = 3 ** num_slots
    cnt = [0] * size
    for mask in range(1, size):
        cnt[mask] = cnt[mask // 3] + mask % 3
    f = [0] * size                     # 出口 dfs(0) = 0
    for mask in range(1, size):
        i = cnt[mask]
        if i > n:
            continue                   # nums[i - 1] 不存在
        p = 1
        for slot in range(1, num_slots + 1):
            if mask // p % 3:
                f[mask] = max(f[mask], f[mask - p] + (nums[i - 1] & slot))
            p *= 3
    return max(f[mask] for mask in range(size) if cnt[mask] == n)
```

**复杂度。** 时间 `O(3^s · s)`；空间 ① ② `O(3^s)`，没有 ③（`s = numSlots`）。

**易错点。**
- 把每个篮子拆成两个槽位用二进制掩码：`2^(2s)` 比 `3^s` 大，而且同篮子的两个槽位有重复状态。
- 顺推的判断照搬：顺推要看「篮子没满」（`< 2`），倒着读要看「篮子里有数」（`!= 0`）；每位三进制数本来就不会超过 `2`。
- ② 漏了「`i > n` 跳过」：`nums = [1, 2]`、`num_slots = 3` 读 `nums[2]`，报 `IndexError`。

**追问。**
- 也能当成匹配问题吗？：每个篮子拆成两个槽位，是二分图最大权匹配，可用 KM 算法。

**同模式。** LC 1066 校园自行车分配 II、LC 1947 最大兼容性评分和、LC 1879 两个数组最小的异或值之和
