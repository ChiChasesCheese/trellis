---
slug: minimum-deletions-to-make-string-balanced
---
## Q
**LC 1653 使字符串平衡的最少删除次数**｜Medium

字符串 `s` 只含 `a` 和 `b`。若不存在下标 `i < j` 使 `s[i] = 'b'` 且 `s[j] = 'a'`，则它是平衡的。求最少删除多少个字符才能平衡。

## A
**一句话。** 平衡串形如 `aaa…bbb`，等价于选一个分界点，删掉左边的所有 `b` 和右边的所有 `a`。`dfs(i)` 是让 `s[:i]` 平衡的最少删除：末位是 `b` 直接沿用 `dfs(i - 1)`；末位是 `a`，取「删掉它」`dfs(i - 1) + 1` 与「保留它、删掉前面全部 `b`」`s[:i]` 里的 `b` 数，两者较小。

**图解。** 每个分界点的代价 = 左边 `b` 的个数 + 右边 `a` 的个数，取最小。

```mermaid
flowchart TB
    L["左半：留 a，删 b"] --> C{"分界点"}
    C --> R["右半：留 b，删 a"]
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class C hot
```

**① 记忆化搜索。**

```python
def minimum_deletions(s):
    bs = list(accumulate((c == "b" for c in s), initial=0))   # bs[i]：s[:i] 里 b 的个数
    @cache
    def dfs(i):                  # 让 s[:i] 平衡的最少删除
        if i == 0:
            return 0
        if s[i - 1] == "b":
            return dfs(i - 1)    # b 排在后面不违规，不用处理
        # 末位 a：删掉它，或保留它并删掉前面全部 b
        return min(dfs(i - 1) + 1, bs[i])
    return dfs(len(s))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0] = 0`，`i` 从小到大填。

```python
def minimum_deletions(s):
    n = len(s)
    bs = list(accumulate((c == "b" for c in s), initial=0))
    f = [0] * (n + 1)            # 出口 dfs(0) = 0
    for i in range(1, n + 1):
        if s[i - 1] == "b":
            f[i] = f[i - 1]
        else:
            f[i] = min(f[i - 1] + 1, bs[i])
    return f[n]
```

**③ 空间优化。** `f[i]` 只读 `f[i - 1]`，`bs[i]` 只是到当前的 `b` 的个数，两个变量就够。

```python
def minimum_deletions(s):
    res = b = 0                  # res：f[i]；b：目前出现的 b 的个数
    for ch in s:
        if ch == "b":
            b += 1               # b 暂时不用处理
        else:
            # 当前 a 要么删掉，要么保留并删掉前面全部 b
            res = min(res + 1, b)
    return res
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 只统计「`b` 后面的 `a`」的个数：这只是其中一种做法的代价，必须在「删这个 `a`」和「删前面所有 `b`」之间取最小；`"bbaaaaabb"` 得 `5`，应为 `2`。
- 遇到 `b` 就更新 `res`：`b` 排在前面并不违规，不需要删；`"bb"` 得 `1`，应为 `0`。
- ① 在 `len(s)` 很大时递归过深：`s = "a" * 5000` 抛 `RecursionError`，提交用 ② 或 ③。

**追问。**
- 前后缀怎么做？：先算每个位置右边 `a` 的个数，再扫一遍，用左边 `b` 的个数加上它，取最小。
- 和 LC 926 的区别？：这里是删字符，LC 926 是翻转字符，转移完全一样，只是「删 `a`」换成「翻转 `a`」。

**同模式。** LC 926 将字符串翻转到单调递增、LC 2938 区分黑球与白球、LC 1004 最大连续1的个数 III
