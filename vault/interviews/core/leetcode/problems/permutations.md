---
slug: permutations
---
## Q
**LC 46 全排列**｜Medium

给一个不含重复数字的数组 `nums`，返回它所有可能的全排列，顺序不限。

## A
**一句话。** 回溯：按位置填数，`dfs(i)` 给第 `i` 位从没用过的元素里挑一个 `nums[j]`，用 `on_path` 标记已用，填满就收进答案。

```python
def permute(nums):
    n = len(nums)
    ans, path = [], [0] * n      # path[i]：第 i 位填什么
    on_path = [False] * n        # nums[j] 是否已被用

    def dfs(i):
        if i == n:
            ans.append(path[:])  # 必须拷贝
            return
        for j in range(n):       # 每层都从 0 扫
            if not on_path[j]:
                path[i] = nums[j]    # 覆盖，不用 pop
                on_path[j] = True
                dfs(i + 1)
                on_path[j] = False   # 恢复现场

    dfs(0)
    return ans
```

**复杂度。** 时间 `O(n·n!)`，空间 `O(n)`。

**易错点。**
- `ans.append(path)` 不拷贝：`path` 是被覆盖的同一个列表，最后是 `[3,2,1]`，`[1,2,3]` 得到 6 个 `[3,2,1]`。
- 漏掉 `on_path[j] = False`：后面分支看到脏状态，`[1,2,3]` 只得 `[[1,2,3]]`，应有 6 个。
- 起点照搬组合题（`range(i, n)`）：排列关心顺序，每层要从 `0` 扫，否则 `[1,2,3]` 只得 `[[1,2,3]]`，应有 6 个。

**追问。**
- 含重复数字怎么办？：先排序，同层若 `nums[j] == nums[j-1]` 且 `not on_path[j-1]` 就跳过（LC 47）。
- 只要第 `k` 个排列？：用阶乘进制逐位确定，不用枚举（LC 60）。

**同模式。** LC 47 全排列 II、LC 78 子集、LC 51 N 皇后、LC 60 排列序列
