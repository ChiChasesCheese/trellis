---
slug: combination-sum-ii
---
## Q
**LC 40 组合总和 II**｜Medium

`candidates` 可能有重复，每个元素最多用一次，找出所有和为 `target` 且不重复的组合。

## A
**一句话。** 答案视角：先排序，`dfs(i, left)` 枚举下一个选 `j`，下一层从 `j + 1` 开始，同层（`j > i`）跳过与前一个相同的数，超过 `left` 就剪枝。

```python
def combination_sum2(candidates, target):
    candidates.sort()            # 相同数相邻，才能去重剪枝
    ans, path = [], []

    def dfs(i, left):            # 从 candidates[i:] 里选，还差 left
        if left == 0:            # 【核心】收答案
            ans.append(path.copy())
            return
        for j in range(i, len(candidates)):
            x = candidates[j]
            if x > left:         # 【剪枝】后面更大，整层结束
                break
            if j > i and x == candidates[j - 1]:
                continue         # 【剪枝】同层不重复选相同的数
            path.append(x)       # 【核心】选
            dfs(j + 1, left - x) # 【核心】往下走：每个数只用一次
            path.pop()           # 【核心】撤销

    dfs(0, target)
    return ans
```

**复杂度。** 时间 `O(2^n)`，空间 `O(target)`。

**易错点。**
- 去重条件写成 `j > 0`：下一层也会跳过合法的第二个 `1`，`[1,1,6]`、`target=8` 得 `[]`。
- 忘了去重：`[10,1,2,7,6,1,5]`、`target=8` 里 `[1,2,5]` 和 `[1,7]` 各出现两次。
- 忘了排序：相同的数不相邻，去重和 `break` 都失效，`[1,2,1]`、`target=3` 得 `[[1,2],[2,1]]`，应为 `[[1,2]]`。

**追问。**
- 元素可重复使用（LC 39）？：下一层从 `j` 开始，不需要同层去重。
- 不比较相邻元素怎么去重？：用 `Counter` 变成 `(值, 个数)`，每层决定这个值选 `0..count` 个。

**同模式。** LC 39 组合总和、LC 216 组合总和 III、LC 90 子集 II、LC 47 全排列 II
