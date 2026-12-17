---
slug: predict-the-winner
---
## Q
**LC 486 预测赢家**｜Medium

两人轮流从 `nums` 的任一端取一个数，各自求总分最大，玩家 1 先手。玩家 1 的分数大于等于玩家 2（平局算赢）返回 `true`。

## A
**一句话。** `dfs(i, j)` 是只剩 `nums[i..j]` 时先手的净胜分：取一端后对手成为先手，减去他在剩余区间的 `dfs`。

**① 记忆化搜索。**

```python
def predict_the_winner(nums):
    @cache
    def dfs(i, j):               # 只剩 nums[i..j]：先手的净胜分
        if i == j:
            return nums[i]       # 只剩一个，先手拿走
        # 取一端后对手成为先手，他的净胜分要减掉
        return max(nums[i] - dfs(i + 1, j),    # 取左端
                   nums[j] - dfs(i, j - 1))    # 取右端
    return dfs(0, len(nums) - 1) >= 0   # 平局算先手赢
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口 `i == j` 变成对角线；`f[i][j]` 读下一行 `i + 1` 和左一格 `j - 1`，所以 `i` 倒序、`j` 正序。

```python
def predict_the_winner(nums):
    n = len(nums)
    f = [[0] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        f[i][i] = nums[i]        # 出口 dfs(i, i) = nums[i]
        for j in range(i + 1, n):
            f[i][j] = max(nums[i] - f[i + 1][j],
                          nums[j] - f[i][j - 1])
    return f[0][n - 1] >= 0
```

**③ 空间优化。** 压成一行：`f[j]` 原来是 `f[i + 1][j]`，`f[j - 1]` 已经是本行刚算出的 `f[i][j - 1]`，`j` 正序刚好。

```python
def predict_the_winner(nums):
    n = len(nums)
    f = nums[:]                  # f[i] = nums[i] 就是对角线出口
    for i in range(n - 2, -1, -1):
        for j in range(i + 1, n):
            f[j] = max(nums[i] - f[j],         # f[j] 还是上一行
                       nums[j] - f[j - 1])     # f[j-1] 已是本行
    return f[n - 1] >= 0
```

**复杂度。** 时间 `O(n²)`；空间 ① ② `O(n²)`，③ `O(n)`。

**易错点。**
- 贪心取两端较大的：`[1,5,233,7]` 得 `false`，应为 `true`。
- 平局判成输（写成 `> 0`）：`[3,3]` 应返回 `true`。
- 递推里「加」对手的分差而不是「减」：表变成区间和，永远非负，`[1,5,2]` 误判 `true`。
- ③ 里 `j` 倒序：`f[j - 1]` 还是上一行的值，`[0,1,0,0]` 得 `false`，应为 `true`。

**追问。**
- 先手的最高得分是多少？：`(sum(nums) + dfs(0, n - 1)) // 2`。
- 偶数个数时呢？：先手总能拿下全部奇数位或全部偶数位，必不输（LC 877）。

**同模式。** LC 877 石子游戏、LC 375 猜数字大小 II、LC 1140 石子游戏 II、LC 312 戳气球
