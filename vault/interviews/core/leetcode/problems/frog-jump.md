---
slug: frog-jump
---
## Q
**LC 403 青蛙过河**｜Hard

青蛙从第一块石子（位置 `0`）出发，第一步只能跳 `1`；上一步跳了 `k`，下一步只能跳 `k - 1`、`k` 或 `k + 1`，且必须落在石子上。判断能否到达最后一块石子。

## A
**一句话。** `dfs(i, k)` 是「能否以最后一跳 `k` 落在第 `i` 块石子上」：上一块石子在 `stones[i] - k`，它的最后一跳只能是 `k - 1`、`k`、`k + 1`。

**① 记忆化搜索。**

```python
def can_cross(stones):
    idx = {pos: i for i, pos in enumerate(stones)}   # 位置 -> 石子下标
    @cache
    def dfs(i, k):               # 能否以最后一跳 k 落在第 i 块石子上
        if i == 0:
            return k == 0        # 起点：还没跳过
        if k <= 0:
            return False         # 之后每一跳都 > 0
        j = idx.get(stones[i] - k)    # 上一块石子
        if j is None:
            return False         # 那个位置没有石子
        return any(dfs(j, p) for p in (k - 1, k, k + 1))   # 上一跳是 k-1、k、k+1
    n = len(stones)
    return any(dfs(n - 1, k) for k in range(n))
```

**② 递推。** `dfs(i, k)` 换成 `f[i][k]`，出口变成 `f[0][0]`，`i` 从小到大填；到第 `i` 块石子至多跳了 `i` 次，所以 `k <= i`。

```python
def can_cross(stones):
    n = len(stones)
    idx = {pos: i for i, pos in enumerate(stones)}
    f = [[False] * (n + 1) for _ in range(n)]
    f[0][0] = True               # 出口 dfs(0, 0) = True
    for i in range(1, n):
        for k in range(1, i + 1):
            j = idx.get(stones[i] - k)
            if j is not None:
                f[i][k] = f[j][k - 1] or f[j][k] or f[j][k + 1]
    return any(f[n - 1])
```

**复杂度。** 时间 `O(n^2)`；空间 ① ② `O(n^2)`，③ 无（状态本身就是 `n^2` 个）。

**易错点。**
- 只记石子可达、不记上一跳：丢了决定下一步范围的信息。
- 每次贪心跳最大步：`[0,1,3,5,8,11,13,15,16]` 会走进死路返回 `False`，应为 `True`。
- ① 漏掉 `k <= 0`：`dfs(i, 0)` 的上一块石子就是自己，一直递归下去，`RecursionError`。
- ① 递归深度：`stones = list(range(2000))` 时 ① 报 `RecursionError`，提交时用 ②。

**追问。**
- 不想开 `n × n` 的表？：用「石子 → 步长集合」的字典从左到右推，每个步长试 `k - 1, k, k + 1` 且必须 `> 0`，只访问可达状态，同样 `O(n^2)`。
- 要输出一条跳法？：从 `(n - 1, k)` 沿着成立的 `(j, p)` 往回找。

**同模式。** LC 55 跳跃游戏、LC 45 跳跃游戏 II、LC 1871 跳跃游戏 VII、LC 1306 跳跃游戏 III
