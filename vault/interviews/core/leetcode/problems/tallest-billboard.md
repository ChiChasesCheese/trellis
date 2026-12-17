---
slug: tallest-billboard
---
## Q
**LC 956 最高的广告牌**｜Hard

钢筋 `rods`（至多 20 根，总长 `≤ 5000`），分到左右两侧（可不用），两侧等高，求最大高度。

## A
**一句话。** 状态压成「高度差」：`dfs(i, d)` 是还没用 `rods[i:]`、当前两侧差为 `d` 时，较短一侧还能再涨的最大高度，最后差必须回到 `0`；每根钢筋可丢弃、加到高侧、加到矮侧。

**① 记忆化搜索。**

```python
def tallest_billboard(rods):
    n = len(rods)
    @cache
    def dfs(i, d):               # 用 rods[i:]，差 d 回到 0 时较短侧还能涨多少
        if i == n:
            return 0 if d == 0 else -inf     # 用完了：必须等高
        x = rods[i]
        res = dfs(i + 1, d)                  # 不用这根
        res = max(res, dfs(i + 1, d + x))    # 加到高侧：差变大，矮侧不涨
        # 加到矮侧：矮侧涨 min(d, x)；x > d 时矮侧越过高侧，新的差是 x - d
        res = max(res, dfs(i + 1, abs(d - x)) + min(d, x))
        return res
    return dfs(0, 0)
```

**② 递推。** `dfs(i, d)` 换成 `f[i][d]`，出口变成第 `n` 层：只有 `f[n][0] = 0`；`i` 从大到小填，`d` 最大是总长 `S`。

```python
def tallest_billboard(rods):
    n, S = len(rods), sum(rods)
    f = [[-inf] * (S + 1) for _ in range(n + 1)]
    f[n][0] = 0                  # 出口 dfs(n, 0) = 0
    for i in range(n - 1, -1, -1):
        x = rods[i]
        for d in range(S + 1):
            f[i][d] = f[i + 1][d]                        # 不用这根
            if d + x <= S:
                f[i][d] = max(f[i][d], f[i + 1][d + x])  # 加到高侧
            f[i][d] = max(f[i][d], f[i + 1][abs(d - x)] + min(d, x))   # 加到矮侧
    return f[0][0]
```

**③ 空间优化。** 第 `i` 层读第 `i + 1` 层的 `d`、`d + x`、`|d - x|` 三处，下标来回跳，不能原地改，只留两行：算完新行，换掉旧行。

```python
def tallest_billboard(rods):
    S = sum(rods)
    f = [-inf] * (S + 1)         # 第 i + 1 层
    f[0] = 0
    for x in reversed(rods):
        g = f.copy()             # 第 i 层，先当作不用这根
        for d in range(S + 1):
            if d + x <= S:
                g[d] = max(g[d], f[d + x])
            g[d] = max(g[d], f[abs(d - x)] + min(d, x))
        f = g
    return f[0]
```

**复杂度。** 时间 `O(n·S)`；空间 ① ② `O(n·S)`，③ `O(S)`，`S` 为总长。

**易错点。**
- ③ 在同一行上原地更新：`f[abs(d - x)]` 可能已经是本轮的值，同一根钢筋被用多次，`[1,2]` 得 `2`，应为 `0`，要写进新行 `g`。
- 加到矮侧时矮侧涨 `x`：`x > d` 时矮侧越过高侧，只涨 `d`，要写 `min(d, x)`；写成 `x`，`[1,1]` 得 `2`，应为 `1`。

**追问。**
- 折半搜索？：每半边 `3^10` 种分法，按差值存最大高度，两边差值相同的配对，`O(3^(n/2))`。
- 为什么记较短一侧？：差固定时，较短一侧越高，最终等高时越高。

**同模式。** LC 416 分割等和子集、LC 494 目标和、LC 1049 最后一块石头的重量 II
