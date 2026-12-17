---
slug: permutations
---
## Q
**LC 46 全排列**｜Medium

给一个不含重复数字的数组 `nums`，返回它所有可能的全排列，顺序不限。

## A
**一句话。** 回溯，枚举这一位填哪个：每层从头扫一遍，跳过已在 `path` 里的数，填满就收进答案。

```python
def permute(nums):
    ans, path = [], []
    used = [False] * len(nums)       # nums[j] 是否已在 path 里
    def dfs():
        if len(path) == len(nums):   # 【核心】收答案：填满了
            ans.append(path.copy())
            return
        for j, x in enumerate(nums): # 每层从头扫：顺序不同算不同排列
            if used[j]:
                continue
            used[j] = True           # 【核心】选
            path.append(x)
            dfs()                    # 【核心】往下走
            path.pop()               # 【核心】撤销
            used[j] = False
    dfs()
    return ans
```

**复杂度。** 时间 `O(n·n!)`，空间 `O(n)`。

**易错点。**
- `ans.append(path)` 不拷贝：最后 `path` 是空的，`[1,2,3]` 得到 6 个 `[]`。
- 漏掉 `used[j] = False`：后面分支看到脏状态，`[1,2,3]` 只得 `[[1,2,3]]`，应有 6 个。
- 起点照搬组合题（`range(i, n)`）：排列关心顺序，每层要从 `0` 扫，否则 `[1,2,3]` 只得 `[[1,2,3]]`，应有 6 个。

**追问。**
- 含重复数字怎么办？：先排序，同层若 `nums[j] == nums[j-1]` 且 `not used[j-1]` 就跳过（LC 47）。
- 只要第 `k` 个排列？：用阶乘进制逐位确定，不用枚举（LC 60）。

**同模式。** LC 47 全排列 II、LC 78 子集、LC 51 N 皇后、LC 60 排列序列
