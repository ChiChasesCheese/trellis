---
slug: count-complete-subarrays-in-an-array
---
## Q
**LC 2799 统计完全子数组的数目**｜Medium

子数组的不同元素个数等于整个数组的不同元素个数，就叫完全子数组。求完全子数组的数目。

## A
**一句话。** 越长越合法的计数窗口：每个右端点把 `left` 缩到刚好不合法，更靠左的 `left` 个左端点都合法，累加 `left`。

```python
def count_complete_subarrays(nums):
    total = len(set(nums))          # 整个数组的种类数
    cnt = Counter()
    ans = left = 0
    for x in nums:
        cnt[x] += 1                         # 入
        while len(cnt) == total:            # 合法：缩到不合法
            out = nums[left]
            cnt[out] -= 1                   # 出
            if cnt[out] == 0:
                del cnt[out]
            left += 1
        ans += left                 # 左端点 0..left-1 都合法
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(k)`。

**易错点。**
- 累加 `right - left + 1`：那是「越短越合法」的写法，`[1,3,1,2,2]` 应得 `4`，会得到 `11`。
- 归零不删键：`len(cnt)` 一直等于 `total`，`while` 把 `left` 推到越界，`[1,3,1,2,2]` 抛 `IndexError`，应为 `4`。

**追问。**
- 还有别的写法吗？：枚举 `left`，右指针只前进，扩到凑齐种类后一次加 `n - right + 1`，凑不齐就 `break`；同为 `O(n)`，但两层指针和边界更绕。
- 恰好 `k` 种的子数组数？：`atMost(k) - atMost(k-1)`，见 LC 992。

**同模式。** LC 992 K 个不同整数的子数组、LC 930 和相同的二元子数组、LC 1248 统计优美子数组、LC 713 乘积小于 K 的子数组
