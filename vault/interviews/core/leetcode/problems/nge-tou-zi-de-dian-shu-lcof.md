---
slug: nge-tou-zi-de-dian-shu-lcof
---
## Q
**剑指 Offer 60 n个骰子的点数**｜Medium

掷 `num` 个六面骰子，按点数和从小到大（`num` 到 `6num`）返回每个和出现的概率。

## A
**一句话。** 计数 DP，`dfs(i, j)` 是 `i` 个骰子和为 `j` 的方案数，按最后一颗的点数转移，最后除以 `6^num`。

**① 记忆化搜索。**

```python
def dice_probability(num):
    @cache
    def dfs(i, j):               # i 个骰子和为 j 的方案数
        if i == 0:
            return 1 if j == 0 else 0     # 没骰子只能凑出 0
        return sum(dfs(i - 1, j - d)      # 最后一颗掷出 d
                   for d in range(1, 7) if j >= d)
    total = 6 ** num
    return [dfs(num, j) / total for j in range(num, 6 * num + 1)]
```

**② 递推。** `dfs(i, j)` 换成 `dp[i][j]`，出口变成第 0 行：只有 `dp[0][0] = 1`；`i` 从小到大填。

```python
def dice_probability(num):
    top = 6 * num
    dp = [[0] * (top + 1) for _ in range(num + 1)]
    dp[0][0] = 1                 # 出口 dfs(0, 0) = 1
    for i in range(1, num + 1):
        for j in range(i, 6 * i + 1):         # i 个骰子的和在 [i, 6i]
            dp[i][j] = sum(dp[i - 1][j - d]
                           for d in range(1, 7) if j >= d)
    total = 6 ** num
    return [dp[num][j] / total for j in range(num, top + 1)]
```

**③ 空间优化。** 压成一行：每个 `dp[i]` 只读 `dp[i - 1]`，`j` 倒序，读 `f[j - d]` 时它们还没被本轮改过；`j` 太小的格子读不到有效值，自动变回 `0`。

```python
def dice_probability(num):
    top = 6 * num
    f = [1] + [0] * top          # 0 个骰子：和为 0 一种
    for _ in range(num):
        for j in range(top, -1, -1):          # 倒序：读的是上一轮
            f[j] = sum(f[j - d] for d in range(1, 7) if j >= d)
    total = 6 ** num
    return [f[j] / total for j in range(num, top + 1)]
```

**复杂度。** 时间 `O(num²)`；空间 ① ② `O(num²)`，③ `O(num)`。

**易错点。**
- 结果下标没平移：和从 `num` 开始，`range(5*num+1)` 在 `num=1` 时混进不可能的和 `0`，漏了和 `6`。
- `j - d` 为负：Python 负下标不报错，会读到行尾，必须显式判断 `j >= d`。
- 中间就把概率四舍五入：误差逐层放大，先用整数计数最后一次相除。
- ③ 里 `j` 正序：`f[0]` 先被本轮清成 `0`，后面的格子读到它，`num = 1` 得六个 `0.0`，应为六个 `1/6`。

**追问。**
- `k` 面骰子呢？：内层改 `range(1, k+1)`，和的范围 `[num, k*num]`。

**同模式。** LC 1155 掷骰子等于目标和的方法数、LC 518 零钱兑换 II、LC 837 新 21 点
