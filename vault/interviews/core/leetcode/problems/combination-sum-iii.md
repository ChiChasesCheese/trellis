---
slug: combination-sum-iii
---
## Q
**LC 216 组合总和 III**｜Medium

只用数字 `1~9`，每个数字至多用一次，找出所有恰好 `k` 个数、和为 `n` 的组合。

## A
**一句话。** 回溯，枚举下一个选哪个：按递增顺序选数避免重复，选够 `k` 个时看剩余和是否为 0；比剩余和大的数、或剩下的数不够凑满 `k` 个，都剪掉。

```python
def combination_sum3(k, n):
    ans, path = [], []
    def dfs(i, left):            # 从 i..9 里选，还差和 left
        d = k - len(path)        # 还要选 d 个
        if d == 0:               # 【核心】收答案：个数够了，和要恰好
            if left == 0:
                ans.append(path.copy())
            return
        for x in range(i, 10):
            if x > left:         # 【剪枝】后面更大，不用试了
                break
            if 10 - x < d:       # 【剪枝】x..9 不到 d 个，凑不够
                break
            path.append(x)       # 【核心】选
            dfs(x + 1, left - x) # 【核心】往下走：每个数只用一次
            path.pop()           # 【核心】撤销
    dfs(1, n)
    return ans
```

**复杂度。** 时间 `O(C(9,k)·k)`，空间 `O(k)`。

**易错点。**
- 递归传 `x` 而不是 `x + 1`：同一个数会被重复选，`k = 2, n = 4` 得 `[[1,3],[2,2]]`，应为 `[[1,3]]`。
- `ans.append(path)` 没拷贝：之后 `path` 被修改，答案跟着变，`k = 3, n = 9` 得 `[[],[],[]]`，要 `path.copy()`。
- 已选够 `k` 个仍继续循环：要在个数到 `k` 时立刻判断并返回。

**追问。**
- 数字集合只有 9 个，还有更快的做法吗？：二进制枚举 `2⁹` 个子集，数位数等于 `k` 且和为 `n` 的收下。

**同模式。** LC 39 组合总和、LC 40 组合总和 II、LC 77 组合、LC 78 子集
