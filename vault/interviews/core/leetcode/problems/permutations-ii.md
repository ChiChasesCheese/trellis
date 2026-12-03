---
slug: permutations-ii
---
## Q
**LC 47 全排列 II**｜Medium

给一个可能含重复数字的数组 `nums`，返回所有不重复的全排列。

## A
**一句话。** 回溯：排序后按位置填数，`dfs(i)` 给第 `i` 位挑 `nums[j]`；同层里相等的数必须按下标顺序用（`nums[j] == nums[j - 1]` 且前一个还没用就跳过），每个排列恰好生成一次。

```python
def permute_unique(nums):
    nums.sort()                  # 相同的数相邻，才能同层去重
    n = len(nums)
    ans, path = [], [0] * n      # path[i]：第 i 位填什么
    on_path = [False] * n        # nums[j] 是否已被用

    def dfs(i):
        if i == n:
            ans.append(path[:])  # 必须拷贝
            return
        for j in range(n):
            if on_path[j]:
                continue
            if j > 0 and nums[j] == nums[j - 1] \
                    and not on_path[j - 1]:
                continue         # 相等的数按下标顺序用
            path[i] = nums[j]    # 覆盖，不用 pop
            on_path[j] = True
            dfs(i + 1)
            on_path[j] = False   # 恢复现场

    dfs(0)
    return ans
```

**复杂度。** 时间 `O(n·P)`（`P` 为不同排列数），空间 `O(n)`。

**易错点。**
- 漏判 `not on_path[j - 1]`：第二个 `1` 永远排不进去，`[1,1,2]` 返回 `[]`。
- 忘了排序：相等的数不相邻，`[1,2,1]` 输出 `6` 个而非 `3` 个。
- `ans.append(path)` 忘记拷贝：`path` 是被覆盖的同一个列表，`[1,1,2]` 得到 `3` 个 `[2,1,1]`。

**追问。**
- 只要不重复排列的个数？：`n! / ∏ c_i!`，不必生成。
- 输出太大放不下？：写成生成器，`yield tuple(path)`。
- 还有别的写法吗？：用 `Counter` 记每个值还剩几个，`dfs` 遍历不同的值而不是 `nums`，同值只试一次，不用排序，但要多维护一个字典。

**同模式。** LC 46 全排列、LC 90 子集 II、LC 40 组合总和 II、LC 31 下一个排列
