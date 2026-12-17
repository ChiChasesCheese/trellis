---
slug: stone-game
---
## Q
**LC 877 石子游戏**｜Medium

偶数堆石子排成一行，两人轮流从行首或行尾取一整堆，先手 Alice 先取，石子总数为奇数，取得多者赢。两人都用最优策略，Alice 能否获胜？

## A
**一句话。** 区间 DP：`dfs(i, j)` 是先手在 `[i, j]` 里能领先对手的最大分差，取左或取右再让对手面对子问题，最后看 `dfs(0, n-1)` 是否大于 0。

**① 记忆化搜索。**

```python
def stone_game(piles):
    @cache
    def dfs(i, j):               # 先手在 piles[i..j] 领先多少
        if i == j:
            return piles[i]      # 只剩一堆，先手全取
        # 取一堆后对手成为先手，他的领先要减掉
        return max(piles[i] - dfs(i + 1, j),   # 取左
                   piles[j] - dfs(i, j - 1))   # 取右
    return dfs(0, len(piles) - 1) > 0
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口 `i == j` 变成对角线；读下一行和左一格，所以 `i` 倒序、`j` 正序。

```python
def stone_game(piles):
    n = len(piles)
    f = [[0] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        f[i][i] = piles[i]       # 出口 dfs(i, i) = piles[i]
        for j in range(i + 1, n):
            f[i][j] = max(piles[i] - f[i + 1][j],
                          piles[j] - f[i][j - 1])
    return f[0][n - 1] > 0
```

**③ 空间优化。** 压成一行：`f[j]` 原来是 `f[i + 1][j]`，`f[j - 1]` 已是本行的 `f[i][j - 1]`，`j` 正序。

```python
def stone_game(piles):
    n = len(piles)
    f = piles[:]                 # f[i] = piles[i] 就是对角线出口
    for i in range(n - 2, -1, -1):
        for j in range(i + 1, n):
            f[j] = max(piles[i] - f[j],        # f[j] 还是上一行
                       piles[j] - f[j - 1])    # f[j-1] 已是本行
    return f[n - 1] > 0
```

**复杂度。** 时间 `O(n²)`；空间 ① ② `O(n²)`，③ `O(n)`。

**易错点。**
- 直接比较取左取右的堆大小：贪心不对，`[3,2,10,4]` 贪心先取 `4` 得 `False`，应为 `True`。
- 对手的得分用加法：用「差值」形式，自己取 `p` 再减去对手在剩余里的领先，不要分别记两个人的分数。
- `i == j` 的边界：只剩一堆时先手全取，返回 `piles[i]`。
- ③ 里 `j` 倒序：`f[j - 1]` 还是上一行的值，`[1,2,1,1]` 得 `False`，应为 `True`。

**追问。**
- 有没有直接结论？：堆数为偶、总数为奇时先手必胜，因为先手可以固定取所有偶数下标堆或所有奇数下标堆，两者和不等，选大的一组即可，所以直接 `return True`。
- 为什么总数奇数？：保证不会平局，所以不是真的需要 DP，这是面试里的陷阱题。

**同模式。** LC 486 预测赢家、LC 1140 石子游戏 II、LC 464 我能赢吗、LC 375 猜数字大小 II
