---
slug: minimum-swaps-to-group-all-1s-together-ii
---
## Q
**LC 2134 最少交换次数来组合所有的 1 II**｜Medium

二进制环形数组 `nums`（首尾相邻），求把所有 `1` 聚到一起所需的最少交换次数（交换任意两个位置）。

## A
**一句话。** 设 `1` 的个数为 `k`，右端点 `i` 走一圈多（下标取模），窗口 `[i-k+1, i]` 定长 `k`，入、更新答案、出，答案是 `k` 减去窗口里最多的 `1`。

```python
def min_swaps(nums):
    n, k = len(nums), sum(nums)    # 窗口长度 = 1 的总数
    if k == 0:                     # 没有 1，不用换
        return 0
    ans = 0                        # 窗口内 1 的最大个数
    cur = 0
    for i in range(n + k - 1):     # 右端点绕环：下标取模
        cur += nums[i % n]         # 1. 入
        left = i - k + 1           # 窗口 [left, i] 恰有 k 个
        if left < 0:               # 窗口还没长到 k
            continue
        ans = max(ans, cur)        # 2. 更新答案
        cur -= nums[left % n]      # 3. 出
    return k - ans                 # 窗口里的 0 = 要换进来的 1
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`。

**易错点。**
- 只枚举线性窗口：`[1,1,0,0,1]` 得 `1`，环形下应为 `0`，跨越末尾的窗口漏了。
- 返回 `best` 而不是 `ones - best`：`[0,1,0,1,1,0,0]` 得 `2`，应为 `1`。
- 右端忘了取模：`i >= n` 时 `nums[i]` 越界。
- `k = 0` 不特判：`[0,0]` 应得 `0`，窗口长为 `0`，`left = i + 1` 在最后一步越界。

**追问。**
- 非环形（LC 1151）怎么改？：去掉取模，窗口起点只取 `0..n-k`。
- 还有别的写法吗？：`nums + nums` 的前缀和，答案 `ones - max(pref[i+ones] - pref[i])`，空间 `O(n)`。

**同模式。** LC 1151 最少交换次数来组合所有的 1、LC 1004 最大连续 1 的个数 III、LC 918 环形子数组的最大和、LC 1658 将 x 减到 0 的最小操作数
