---
slug: permutations-ii
---
## Q
**LC 47 全排列 II**｜Medium

给一个可能含重复数字的数组 `nums`，返回所有不重复的全排列。

## A
**一句话。** 回溯：排序后按位置填数，`dfs()` 给 `path` 的下一位挑 `nums[j]`；同层里相等的数必须按下标顺序用（`nums[j] == nums[j - 1]` 且前一个还没用就跳过），每个排列恰好生成一次。

```python
def permute_unique(nums):
    nums.sort()                  # 相同的数相邻，才能同层去重
    n = len(nums)
    ans, path = [], []
    used = [False] * n           # nums[j] 是否已在 path 里

    def dfs():                   # 给 path 的下一位挑一个
        if len(path) == n:       # 【核心】收答案：填满了
            ans.append(path.copy())
            return
        for j in range(n):
            if used[j]:
                continue
            if j > 0 and nums[j] == nums[j - 1] and not used[j - 1]:
                continue         # 【剪枝】相等的数按下标顺序用：前一个没用，这个就不能先用
            used[j] = True       # 【核心】选
            path.append(nums[j])
            dfs()                # 【核心】往下走
            path.pop()           # 【核心】撤销
            used[j] = False

    dfs()
    return ans
```

**复杂度。** 时间 `O(n·P)`（`P` 为不同排列数），空间 `O(n)`。

**易错点。**
- 漏判 `not used[j - 1]`：第二个 `1` 永远排不进去，`[1,1,2]` 返回 `[]`。
- 忘了排序：相等的数不相邻，`[1,2,1]` 输出 `6` 个而非 `3` 个。
- `ans.append(path)` 忘记拷贝：`path` 最后被撤销成空的，`[1,1,2]` 得到 `3` 个 `[]`。

**追问。**
- 只要不重复排列的个数？：`n! / ∏ c_i!`，不必生成。
- 输出太大放不下？：写成生成器，`yield tuple(path)`。
- 还有别的写法吗？：用 `Counter` 记每个值还剩几个，`dfs` 遍历不同的值而不是 `nums`，同值只试一次，不用排序，但要多维护一个字典。

**同模式。** LC 46 全排列、LC 90 子集 II、LC 40 组合总和 II、LC 31 下一个排列
