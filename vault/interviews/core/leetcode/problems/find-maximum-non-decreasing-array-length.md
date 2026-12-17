---
slug: find-maximum-non-decreasing-array-length
---
## Q
**LC 2945 找出最长非递减数组的长度**｜Hard

可以多次把一个连续子数组替换成它的和。求能得到的最长非递减数组的长度。

## A
**一句话。** 单调队列优化 DP：切成段和非递减的最多段，`dfs(i)` 是前 `i` 个数的（最多段数，此时末段最小和），取最右的可行分割点 `j`（`s[j] + last[j] <= s[i]`）；可行门槛 `s[j] + last[j]` 递增，用单调队列把扫 `j` 降到线性。

**① 记忆化搜索。**

```python
def find_maximum_length(nums):
    s = list(accumulate(nums, initial=0))    # 前缀和
    @cache
    def dfs(i):                  # 前 i 个数：(最多几段, 取到时最后一段的最小和)
        if i == 0:
            return 0, 0
        for j in range(i - 1, -1, -1):       # 最右的可行 j 最好
            cnt, last = dfs(j)
            if s[j] + last <= s[i]:          # 末段 s[i]-s[j] 不小于上一段
                return cnt + 1, s[i] - s[j]
    return dfs(len(nums))[0]
```

**② 递推。** `dfs(i)` 换成 `f[i]`、`last[i]`，出口 `f[0] = 0`，`i` 从小到大填；每个 `i` 从右往左扫 `j`，`O(n)`。

```python
def find_maximum_length(nums):
    n = len(nums)
    s = list(accumulate(nums, initial=0))
    f = [0] * (n + 1)            # f[i]：前 i 个数最多切几段
    last = [0] * (n + 1)         # 取到 f[i] 时最后一段的最小和
    for i in range(1, n + 1):
        for j in range(i - 1, -1, -1):       # 最右的可行 j 最好
            if s[j] + last[j] <= s[i]:
                f[i], last[i] = f[j] + 1, s[i] - s[j]
                break
    return f[n]
```

**③ 单调队列优化。** 扫 `j` 换成队列：门槛 `key(j) = s[j] + last[j]` 在队里严格递增，队首弹到次队首不可行为止；新点 `i` 更靠右且 `key` 更小，队尾旧点永远用不上。

```python
def find_maximum_length(nums):
    n = len(nums)
    s = list(accumulate(nums, initial=0))
    f = [0] * (n + 1)            # f[i]：前 i 个数最多切几段
    last = [0] * (n + 1)         # 取到 f[i] 时最后一段的最小和
    key = lambda j: s[j] + last[j]   # j 作末段起点的可行门槛
    q = deque([0])               # 下标，key 严格递增
    for i in range(1, n + 1):
        while len(q) > 1 and key(q[1]) <= s[i]:
            q.popleft()          # 次队首也可行：队首不是最右
        j = q[0]
        f[i] = f[j] + 1
        last[i] = s[i] - s[j]
        while q and key(q[-1]) >= key(i):
            q.pop()              # i 更靠右且 key 更小，旧的无用
        q.append(i)
    return f[n]
```

**复杂度。** 时间 ① ② `O(n²)`，③ `O(n)`；空间 `O(n)`。

**易错点。**
- 取最左的可行 `j`：段数偏少，`[1,2,3,4]` 得 `1`，应为 `4`。
- 条件写成 `<`：非递减允许相等，`[3,3]` 得 `1`，应为 `2`。
- ③ 队首只弹一次：要 `while` 弹到次队首不可行为止，`[2,1,4,4]` 得 `2`，应为 `3`。
- ① 递归深度是 `n`：`n` 上千就超过 Python 默认的递归上限，实测 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 为什么只看最右的可行点？：段数随 `j` 单调不降，且越靠右，最后一段和越小，对后面越有利。
- 改成严格递增？：条件改成 `s[j] + last[j] < s[i]`，其余不变。

**同模式。** LC 300 最长递增子序列、LC 239 滑动窗口最大值、LC 862 和至少为 K 的最短子数组、LC 1696 跳跃游戏 VI
