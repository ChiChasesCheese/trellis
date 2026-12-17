---
slug: find-the-minimum-amount-of-time-to-brew-potions
---
## Q
**LC 3494 酿造药水需要的最少总时间**｜Medium

`n` 个巫师按顺序处理 `m` 瓶药水，巫师 `i` 处理药水 `j` 用时 `skill[i]·mana[j]`；药水做完一道必须立刻交给下一位巫师。求全部做完的最短时间（`n, m <= 5000`）。

## A
**一句话。** 斜率优化 DP：药水一旦开始就不能停，它到达巫师 `i` 的时刻是 `t + b·pre[i]`（`pre` 为技能前缀和，`b` 是这瓶的 `mana`），必须不早于巫师 `i` 做完上一瓶的 `t' + a·pre[i+1]`；所以 `dfs(j)`（第 `j` 瓶开始的时刻）`= dfs(j-1) + max(a·pre[i+1] - b·pre[i])`，这个最大值是点 `(pre[i], pre[i+1])` 上的最大点积，落在凸壳上。

**① 记忆化搜索。**

```python
def min_time(skill, mana):
    n, m = len(skill), len(mana)
    pre = list(accumulate(skill, initial=0))
    @cache
    def dfs(j):                  # 第 j 瓶（从 1 起）开始的时刻
        if j == 1:
            return 0
        a, b = mana[j - 2], mana[j - 1]      # 上一瓶、这一瓶
        # 到达巫师 i 时他必须已做完上一瓶：t + b·pre[i] >= t' + a·pre[i+1]
        return dfs(j - 1) + max(a * pre[i + 1] - b * pre[i]
                                for i in range(n))
    return dfs(m) + mana[-1] * pre[n]        # 最后一瓶走完全程
```

**② 递推。** `dfs(j)` 换成 `f[j]`，出口 `f[1] = 0`，`j` 从小到大填；每瓶对所有巫师现求最大值，`O(n)`。

```python
def min_time(skill, mana):
    n, m = len(skill), len(mana)
    pre = list(accumulate(skill, initial=0))
    f = [0] * (m + 1)            # f[j]：第 j 瓶开始的时刻，f[1] = 0
    for j, (a, b) in enumerate(pairwise(mana), 2):
        f[j] = f[j - 1] + max(a * pre[i + 1] - b * pre[i]
                              for i in range(n))
    return f[m] + mana[-1] * pre[n]
```

**③ 斜率优化。** `a·y - b·x` 是点 `(x, y) = (pre[i], pre[i+1])` 与方向 `(-b, a)` 的点积，最大值一定在上凸壳上；凸壳只建一次，每瓶药水按斜率 `b/a` 二分找顶点，`O(log n)`。

```python
def min_time(skill, mana):
    pre = list(accumulate(skill, initial=0))
    hull = []                    # 点 (pre[i], pre[i+1]) 的上凸壳，x 递增
    for x, y in zip(pre, pre[1:]):
        while len(hull) > 1:
            (x1, y1), (x2, y2) = hull[-2:]
            if (y2 - y1) * (x - x2) > (y - y2) * (x2 - x1):
                break            # 斜率还在下降：hull[-1] 保留
            hull.pop()
        hull.append((x, y))
    t = 0                        # 当前这瓶开始的时刻
    for a, b in pairwise(mana):
        lo, hi = 0, len(hull) - 1
        while lo < hi:           # 第一个斜率 <= b/a 的顶点
            k = (lo + hi) // 2
            (x1, y1), (x2, y2) = hull[k], hull[k + 1]
            if (y2 - y1) * a <= b * (x2 - x1):
                hi = k
            else:
                lo = k + 1
        x, y = hull[lo]
        t += a * y - b * x       # 最大的 a·pre[i+1] - b·pre[i]
    return t + mana[-1] * pre[-1]
```

**复杂度。** 时间 ① ② `O(nm)`，③ `O(n + m log n)`；空间 ① ② `O(m)`，③ `O(n)`。

**易错点。**
- 每位巫师各自取 `max(自己空闲, 上一位做完)`：药水不能在两位巫师之间等待，开始时刻要整体决定，`skill=[1,5,2,4,3]`、`mana=[5,1,4,2,3]` 得 `109`，应为 `155`。
- 前缀和下标错位：到达巫师 `i` 前经过的是 `skill[0..i-1]`，用 `pre[i]`；做完是 `pre[i+1]`，到达也用 `pre[i+1]`，同样的输入得 `126`。
- ① 递归深度是药水数 `m`：`m=1000` 超过 Python 默认的递归上限，实测 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 为什么取最大值就够？：每个约束都是 `t >= t' + a·pre[i+1] - b·pre[i]`，最小的可行 `t` 就是它们的最大值。
- 为什么 `n, m <= 5000` 时 ② 就够？：`O(nm)` 是 `2.5·10^7`，`n = m = 5000` 本机实测 ② 约 `0.9` 秒、③ 约 `0.002` 秒；③ 只在 `n, m` 更大时才有必要。

**同模式。** LC 134 加油站、LC 1840 最高建筑高度
