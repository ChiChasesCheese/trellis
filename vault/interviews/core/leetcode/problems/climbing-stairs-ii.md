---
slug: climbing-stairs-ii
---
## Q
**LC 3693 爬楼梯 II**｜Medium

台阶编号 `0..n`，从 `i` 只能跳到 `i+1`、`i+2`、`i+3`，跳到 `j` 的成本是 第 `j` 级的成本加 `(j-i)^2`（第 `j` 级的成本存在 `costs[j-1]`）。求从 `0` 到 `n` 的最小总成本，`n <= 10^5`。

## A
**一句话。** `dfs(j)` 是跳到第 `j` 级的最小成本：枚举最后一跳的步长 `d`（`1..3`），`dfs(j) = costs[j-1] + min(dfs(j-d) + d^2)`，出口 `dfs(0) = 0`。

**① 记忆化搜索。**

```python
def climb_stairs(n, costs):
    @cache
    def dfs(j):                   # 到第 j 级的最小成本
        if j == 0:
            return 0              # 起点：还没花钱
        # 最后一跳的步长 d 只有 1、2、3 三种
        return costs[j - 1] + min(
            dfs(j - d) + d * d
            for d in (1, 2, 3) if j >= d)
    return dfs(n)
```

**② 递推。** `dfs(j)` 换成 `f[j]`，出口变成 `f[0]`，`j` 从小到大填。

```python
def climb_stairs(n, costs):
    f = [0] * (n + 1)             # 出口 dfs(0) = 0
    for j, x in enumerate(costs, 1):
        f[j] = x + min(
            f[j - d] + d * d
            for d in (1, 2, 3) if j >= d)
    return f[n]
```

**③ 空间优化。** `f[j]` 只读前三项，留三个变量；不存在的台阶记 `inf`。

```python
def climb_stairs(n, costs):
    a, b, c = inf, inf, 0         # f[j-3]、f[j-2]、f[j-1]，从 j = 1 起
    for x in costs:
        a, b, c = b, c, x + min(a + 9, b + 4, c + 1)   # d = 3、2、1
    return c
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 跳跃成本写成 `d` 而不是 `d^2`：`n=3, costs=[9,8,3]` 得 `6`，应为 `12`。
- 第 `j` 级的成本取 `costs[j]`：数组从第 `1` 级开始存，应取 `costs[j-1]`，否则 `j=n` 越界。
- ① 漏掉 `j >= d`：`dfs` 一路递归到负数，直到 `costs` 下标越界，`n=3, costs=[9,8,3]` 报 `IndexError`。
- ① 递归深度是 `n`：`n=10^5` 远超 Python 默认上限 `1000`，提交时用 ② 或 ③。

**追问。**
- 步长上限变成 `k`？：内层枚举 `1..k`，时间 `O(nk)`；③ 要留 `k` 个变量，用长度 `k` 的环形数组。

**同模式。** LC 746 使用最小花费爬楼梯、LC 70 爬楼梯、LC 198 打家劫舍、LC 45 跳跃游戏 II
