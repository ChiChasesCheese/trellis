---
slug: new-21-game
---
## Q
**LC 837 新 21 点**｜Medium

爱丽丝从 0 分开始，只要分数小于 `k` 就抽一次数，每次从 `[1, max_pts]` 等概率抽一个整数加到分数上；分数达到 `k` 或更高就停。求最终分数不超过 `n` 的概率。

## A
**一句话。** 前缀和优化 DP：`dfs(i)` 是恰好到达分数 `i` 的概率，等于前面 `max_pts` 个、且分数小于 `k`（还会继续抽）的位置的概率和除以 `max_pts`；这段窗口和用滑动窗口维护。

**① 记忆化搜索。**

```python
def new21_game(n, k, max_pts):
    if k == 0 or n >= k + max_pts - 1:
        return 1.0               # 一定不会超过 n
    @cache
    def dfs(i):                  # 恰好到达分数 i 的概率
        if i == 0:
            return 1.0           # 起点
        # 只有分数 < k 的位置还会抽，抽到 i 的概率 1 / max_pts
        lo = max(0, i - max_pts)
        return sum(dfs(j) for j in range(lo, min(i, k))) / max_pts
    return sum(dfs(i) for i in range(k, n + 1))   # 停在 k..n
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口 `f[0] = 1`，`i` 从小到大填；窗口每次现求和，`O(max_pts)`。

```python
def new21_game(n, k, max_pts):
    if k == 0 or n >= k + max_pts - 1:
        return 1.0
    f = [0.0] * (n + 1)
    f[0] = 1.0                   # 出口 dfs(0) = 1
    for i in range(1, n + 1):
        lo = max(0, i - max_pts)
        f[i] = sum(f[lo:min(i, k)]) / max_pts
    return sum(f[k:])
```

**③ 前缀和优化。** 窗口和 `window` 随 `i` 右移：加进新的 `f[i]`（`i < k`），移出 `f[i - max_pts]`，每格 `O(1)`。

```python
def new21_game(n, k, max_pts):
    if k == 0 or n >= k + max_pts - 1:
        return 1.0
    f = [0.0] * (n + 1)
    f[0] = 1.0                   # 出口 dfs(0) = 1
    window, ans = 1.0, 0.0       # window：f[i-max_pts .. i-1] 里下标 < k 的和
    for i in range(1, n + 1):
        f[i] = window / max_pts
        if i < k:
            window += f[i]       # 还会继续抽，可以作为跳板
        else:
            ans += f[i]          # 到这里就停了，计入答案
        if 0 <= i - max_pts < k:
            window -= f[i - max_pts]   # 滑出窗口
    return ans
```

**复杂度。** 时间 ① ② `O(n · max_pts)`，③ `O(n)`；空间 `O(n)`。

**易错点。**
- 窗口里放了 `i >= k` 的位置：分数达到 `k` 就不再抽，它们不能转移给后面，`(n, k, max_pts) = (5, 4, 3)` 得 `0.95473`，应为 `0.80247`。
- 不处理 `k = 0` 或 `n` 足够大：这些情形概率恒为 `1`，直接返回。
- ③ 减窗口时不判下标范围：`i - max_pts` 可能为负，或本来就没加入过窗口（下标 `>= k`）。
- ① 递归深度能到 `k`：`k` 上万时超过 Python 默认的递归上限，提交时用 ② 或 ③。

**追问。**
- 为什么不超过 `k + max_pts - 1`？：最后一次抽之前分数最大是 `k - 1`，再抽最多 `max_pts`。

**同模式。** LC 1155 掷骰子等于目标和的方法数、LC 688 骑士在棋盘上的概率
