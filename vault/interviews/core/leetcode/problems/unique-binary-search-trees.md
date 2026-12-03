---
slug: unique-binary-search-trees
---
## Q
**LC 96 不同的二叉搜索树**｜Medium

节点值为 `1..n` 的二叉搜索树有多少种形态？

## A
**一句话。** 区间 DP 的计数型：`dfs(m)` 是 `m` 个节点的 BST 数，枚举根，左 `l` 个、右 `m-1-l` 个，左右子树互相独立、方案数相乘（卡特兰数）。

```python
def num_trees(n):
    @cache
    def dfs(m):              # m 个节点的 BST 数
        if m == 0:
            return 1         # 空树算 1 种
        # 枚举根：左子树 l 个节点，右子树 m-1-l 个
        return sum(dfs(l) * dfs(m - 1 - l)
                   for l in range(m))

    return dfs(n)
```

**复杂度。** 时间 `O(n²)`，空间 `O(n)`。

**易错点。**
- 空树当 `0` 种：`dfs(0) = 0` 会让 `n=2` 得 `0`，应为 `2`。
- 右子树大小写成 `m - l`：根还占一个节点，`l = 0` 时调用 `dfs(m)` 自己，`RecursionError`。

**追问。**
- 还有别的写法吗？：自底向上 `g[k]` 按节点数从小到大累加，不用递归。
- 要列出所有树？：递归 `build(lo, hi)`，枚举根后对左右列表做笛卡尔积（LC 95）。
- `n` 很大怎么算？：用公式 `C(2n, n) / (n + 1)`，`math.comb` 一步到位。

**同模式。** LC 95 不同的二叉搜索树 II、LC 241 为运算表达式设计优先级、LC 22 括号生成、LC 1130 叶值的最小代价生成树
