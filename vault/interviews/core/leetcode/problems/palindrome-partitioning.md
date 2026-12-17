---
slug: palindrome-partitioning
---
## Q
**LC 131 分割回文串**｜Medium

把字符串 `s` 分割成若干子串，使每段都是回文，返回所有分割方案。

## A
**一句话。** `dfs(i)` 表示 `s[i:]` 还没切，枚举这一段的结束位置 `j`，这一段是回文（否则剪掉）就记入 `path` 并递归 `dfs(j + 1)`。

```python
def partition(s):                    # LC 131：每段是回文
    n, ans, path = len(s), [], []
    def dfs(i):                      # 还要切 s[i:]
        if i == n:                   # 【核心】收答案：字符用完，一种划分
            ans.append(path.copy())
            return
        for j in range(i, n):        # 枚举这一段的结束位置
            t = s[i:j + 1]
            if t != t[::-1]:         # 【剪枝】不是回文，这一段不能切
                continue
            path.append(t)           # 【核心】选
            dfs(j + 1)               # 【核心】往下走：切剩下的后缀
            path.pop()               # 【核心】撤销
    dfs(0)
    return ans
```

**复杂度。** 时间 `O(n · 2^n)`（切法最多 `2^(n-1)` 种，每种拷贝和判回文各 `O(n)`），空间 `O(n)`（不算答案）。

**易错点。**
- `ans.append(path)` 不拷贝：`"aab"` 最后得 `[[], []]`。
- 递归写成 `dfs(j)`：下一层又从同一个字符起，`"a"` 无限递归，抛 `RecursionError`；应为 `dfs(j + 1)`。
- 终止条件写成 `i == n - 1`：最后一个字符还没切就收集，`"a"` 得 `[[]]`，应为 `[["a"]]`。

**追问。**
- 最少分割次数（LC 132）？：先预处理回文表 `pal[i][j]`，再做一维 DP：`dp[j] = min(dp[i-1] + 1)`，`pal[i][j]` 为真。
- 还有别的写法吗？：先用区间 DP 预处理回文表 `pal[i][j]`（`i` 从大到小填），回溯里判回文变成 `O(1)`，代价是 `O(n^2)` 空间；`n ≤ 16` 时不值得。

**同模式。** LC 132 分割回文串 II、LC 93 复原 IP 地址、LC 17 电话号码的字母组合、LC 78 子集
