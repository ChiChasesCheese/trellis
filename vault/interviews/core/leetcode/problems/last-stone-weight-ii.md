---
slug: last-stone-weight-ii
---
## Q
**LC 1049 最后一块石头的重量 II**｜Medium

每回合任选两块石头粉碎（相等都消失，否则剩差值）。求最后剩下石头的最小可能重量，没有则为 `0`。

## A
**一句话。** 结果是带正负号的代数和，等价于分成两堆使差最小：0-1 背包，`dfs(i, s)` 是前 `i` 块能否凑出总重 `s`，答案取不超过 `总重//2` 的最大可达 `s`。

**① 记忆化搜索。**

```python
def last_stone_weight_ii(stones):
    n, total = len(stones), sum(stones)
    half = total // 2             # 分两堆，小的那堆重量不超过 half
    @cache
    def dfs(i, s):                # 前 i 块能否凑出总重 s
        if i == 0:
            return s == 0         # 一块都不选：只凑得出 0
        w = stones[i - 1]
        return dfs(i - 1, s) or (s >= w and dfs(i - 1, s - w))   # 不选 w / 选 w
    # 两堆重 best 和 total - best，差 total - 2 * best，best 越大越小
    best = max(s for s in range(half + 1) if dfs(n, s))
    return total - 2 * best
```

**② 递推。** `dfs(i, s)` 换成 `f[i][s]`，出口变成第 0 行：只有 `f[0][0]` 为真。

```python
def last_stone_weight_ii(stones):
    n, total = len(stones), sum(stones)
    half = total // 2
    f = [[False] * (half + 1) for _ in range(n + 1)]
    f[0][0] = True                # 出口 dfs(0, 0) = True
    for i, w in enumerate(stones, 1):
        for s in range(half + 1):
            f[i][s] = f[i - 1][s] or (s >= w and f[i - 1][s - w])   # 只读上一行
    best = max(s for s in range(half + 1) if f[n][s])
    return total - 2 * best
```

**③ 空间优化。** 压成一行，`s` 倒序：算 `f[s]` 时 `f[s - w]` 还没被本行改过，仍是上一行的值。

```python
def last_stone_weight_ii(stones):
    total = sum(stones)
    half = total // 2
    f = [True] + [False] * half
    for w in stones:
        for s in range(half, w - 1, -1):    # 倒序：每块石头只用一次
            f[s] = f[s] or f[s - w]
    best = max(s for s in range(half + 1) if f[s])
    return total - 2 * best
```

**复杂度。** 时间 `O(n·total)`；空间 ① ② `O(n·total)`，③ `O(total)`。

**易错点。**
- 贪心每次砸最重两块：`[31,26,33,21,40]` 得 `9`，应为 `5`。
- 转移读本行 `f[i][s - w]`，或 ③ 里 `s` 正序：一块石头被用多次，`[1,3]` 得 `0`，应为 `2`。
- 漏设 `f[0][0] = True`：整张表全 `False`，`max()` 抛 `ValueError`。

**追问。**
- 要输出具体分组？：用 ② 的整表从 `f[n][best]` 回走，`f[i-1][s]` 为真则不选第 `i` 块，否则选并 `s -= w`。
- 能更快吗？：用整数当位集，每块石头 `bits |= bits << w`。

**同模式。** LC 416 分割等和子集、LC 494 目标和、LC 474 一和零、LC 1046 最后一块石头的重量
