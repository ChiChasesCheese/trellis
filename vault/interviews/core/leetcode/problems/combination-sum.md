---
slug: combination-sum
---
## Q
**LC 39 组合总和**｜Medium

给无重复元素的 `candidates`（每个数可重复选），找出所有和为 `target` 的不同组合。

## A
**一句话。** 回溯，枚举下一个选哪个：`dfs(i, left)` 只从 `i` 及之后选（避免顺序不同的重复组合），同一个数可连选所以传 `j` 而不是 `j + 1`；排序后超过 `left` 就剪掉。

```python
def combination_sum(candidates, target):
    candidates.sort()                # 排序后才能剪枝
    ans, path = [], []
    def dfs(i, left):                # 从 candidates[i:] 里选，还差 left
        if left == 0:                # 【核心】收答案
            ans.append(path.copy())
            return
        for j in range(i, len(candidates)):
            x = candidates[j]
            if x > left:             # 【剪枝】后面只会更大
                break
            path.append(x)           # 【核心】选
            dfs(j, left - x)         # 【核心】往下走：传 j，同一个数可再选
            path.pop()               # 【核心】撤销
    dfs(0, target)
    return ans
```

**复杂度。** 时间指数级，由 `target / min(candidates)` 层深限制，空间 `O(target / min)`。

**易错点。**
- 内层循环每层都从 `0` 开始：得到排列，`[2,3,6,7]`、`7` 多出 `[2,3,2]` 等。
- 递归传 `j + 1`：每个数只能用一次，只得 `[[7]]`。
- `ans.append(path)` 不拷贝：结果全变成同一个空列表。
- 不排序就 `break`：`[5,2]`、`4` 一上来遇到 `5 > 4` 就停，漏掉 `[2,2]`。

**追问。**
- 每个数只能用一次且有重复（LC 40）？：排序后同层跳过与前一个相同的数，递归传 `j + 1`。
- 只问有多少种（LC 518）？：动态规划，外层遍历数、内层遍历和，`dp[t] += dp[t - x]`。

**同模式。** LC 40 组合总和 II、LC 216 组合总和 III、LC 78 子集、LC 518 零钱兑换 II
