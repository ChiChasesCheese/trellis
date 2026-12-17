---
slug: combination-sum-iv
---
## Q
**LC 377 组合总和 Ⅳ**｜Medium

不同正整数数组 `nums` 可重复取，求和为 `target` 的序列个数（顺序不同算不同）。

## A
**一句话。** 完全背包求排列数：`dfs(i)` 是和为 `i` 的序列数，枚举最后一个数 `x`，`dfs(i) = Σ dfs(i - x)`；出口 `dfs(0) = 1`（空序列）。

**① 记忆化搜索。**

```python
def combination_sum4(nums, target):
    @cache
    def dfs(i):                   # 和为 i 的序列数
        if i == 0:
            return 1              # 空序列
        # 最后一个数是 x：前面是和为 i - x 的序列
        return sum(dfs(i - x) for x in nums if x <= i)
    return dfs(target)
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0]`，`i` 从小到大填；外层是目标和 → 计顺序。

```python
def combination_sum4(nums, target):
    f = [0] * (target + 1)
    f[0] = 1                      # 出口 dfs(0) = 1
    for i in range(1, target + 1):
        f[i] = sum(f[i - x] for x in nums if x <= i)
    return f[target]
```

**复杂度。** 时间 `O(target·|nums|)`；空间 ① ② `O(target)`。

**易错点。**
- ② 里循环顺序写反（外层数、内层目标和）：变成不计顺序的组合数，`[1,2,3]`、`4` 得 `4` 而非 `7`。
- `f[0]` 写成 `0`：整张表恒为 `0`。
- ① 漏了 `@cache`：同一个 `dfs(i)` 被反复算，`[1,2]`、`target=30` 要调用 `3524577` 次。
- ① 递归深度是 `target`：`[1]`、`target=1000` 报 `RecursionError`，提交时用 ②。

**追问。**
- 数组含负数会怎样？：可能出现无限长序列，必须限制序列长度或禁止正负抵消。
- 不计顺序怎么算？：循环顺序对调，即 LC 518 零钱兑换 II。

**同模式。** LC 518 零钱兑换 II、LC 322 零钱兑换、LC 70 爬楼梯、LC 279 完全平方数
