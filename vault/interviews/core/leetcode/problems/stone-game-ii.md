---
slug: stone-game-ii
---
## Q
**LC 1140 石子游戏 II**｜Medium

一排石子堆，Alice 先手，当前上限 `M`（初始 1）时可拿剩下最前面的 `X` 堆（`1 ≤ X ≤ 2M`），之后 `M = max(M, X)`。双方最优，求 Alice 最多拿多少。

## A
**一句话。** 博弈 DP：`dfs(i, m)` 是从第 `i` 堆起、上限 `m` 时当前玩家最多拿多少 = 剩余总和 - 对手在下一状态的最优值。

**① 记忆化搜索。**

```python
def stone_game_ii(piles):
    n = len(piles)
    suf = list(accumulate(piles[::-1]))[::-1] + [0]   # suf[i]：i 起的和

    @cache
    def dfs(i, m):               # 当前玩家从 i 起、上限 m，最多拿多少
        if i + 2 * m >= n:
            return suf[i]        # 能全拿就全拿
        return max(suf[i] - dfs(i + x, max(m, x))     # 拿 x 堆，剩下的对手最优
                   for x in range(1, 2 * m + 1))

    return dfs(0, 1)
```

**② 递推。** `dfs(i, m)` 换成 `f[i][m]`，`dfs` 只调用更大的 `i`，所以 `i` 从后往前填；`m` 用不到超过 `n`。

```python
def stone_game_ii(piles):
    n = len(piles)
    suf = list(accumulate(piles[::-1]))[::-1] + [0]
    f = [[0] * (n + 1) for _ in range(n + 1)]     # f[n][·] = 0：没有石子了
    for i in range(n - 1, -1, -1):
        for m in range(1, n + 1):
            if i + 2 * m >= n:
                f[i][m] = suf[i]  # 能全拿就全拿
            else:
                f[i][m] = max(suf[i] - f[i + x][max(m, x)]
                              for x in range(1, 2 * m + 1))
    return f[0][1]
```

**复杂度。** 时间 `O(n^3)`，空间 `O(n^2)`（① ② 相同）。

**易错点。**
- 分别记两人的分数：状态翻倍且容易混；用「总和 - 对手最优」只需一个值。
- 能全拿时还去枚举：`i + 2m ≥ n` 时直接返回后缀和，否则会越界或多算。
- ② `i` 从小到大填：读到还没填的 `0`，`[2,7,9,4,4]` 得 `26`，应为 `10`。
- ① 漏了 `@cache`：12 堆都是 `1` 时 `dfs` 要调用 211 次，加了只要 35 次。

**追问。**
- 为什么是 `O(n^3)`？：状态 `n × n`，每个枚举 `O(n)` 个 `x`。

**同模式。** LC 877 石子游戏、LC 486 预测赢家、LC 1406 石子游戏 III
