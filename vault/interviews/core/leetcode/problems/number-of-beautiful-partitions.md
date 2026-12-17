---
slug: number-of-beautiful-partitions
---
## Q
**LC 2478 完美分割的方案数**｜Hard

数字字符串 `s`，整数 `k` 和 `minLength`。一个分割是"完美"的当且仅当：恰好分成 `k` 个子串，每个子串长度至少 `minLength`，且每个子串以质数数字（`2 3 5 7`）开头、以非质数数字结尾。求完美分割的方案数，对 `10^9 + 7` 取模。

## A
**一句话。** `dfs(j, i)` 表示前 `i` 个字符分成 `j` 段的方案数，来自所有满足 `t <= i - minLength` 且 `s[t]` 为质数的 `dfs(j-1, t)` 之和；① ② 直接枚举 `t`，③ 让 `i` 右移时顺手累加这个和，把内层循环压掉。

```mermaid
flowchart TD
    A["前 t 个分成 j-1 段"] -->|t 够远且 s t 为质数| B["累加成 acc"]
    B -->|s i-1 为非质数| C["前 i 个分成 j 段"]
```

**① 记忆化搜索。**

```python
def beautiful_partitions(s, k, min_length):
    M = 10 ** 9 + 7
    n = len(s)
    prime = lambda c: c in '2357'

    @cache
    def dfs(j, i):               # 前 i 个字符分成 j 段的方案数
        if j == 0:
            return 1 if i == 0 else 0    # 零段只能分空串
        if i == 0 or prime(s[i - 1]):
            return 0             # 最后一段要以非质数结尾
        # 最后一段从 t 开始：长度 >= min_length，且以质数开头
        return sum(dfs(j - 1, t) for t in range(i - min_length + 1)
                   if prime(s[t])) % M

    return dfs(k, n)
```

**② 递推。** `dfs(j, i)` 换成 `f[j][i]`，出口变成 `f[0][0] = 1`，`j` 从小到大填。

```python
def beautiful_partitions(s, k, min_length):
    M = 10 ** 9 + 7
    n = len(s)
    prime = lambda c: c in '2357'
    f = [[0] * (n + 1) for _ in range(k + 1)]
    f[0][0] = 1                  # 出口 dfs(0, 0) = 1
    for j in range(1, k + 1):
        for i in range(1, n + 1):
            if not prime(s[i - 1]):      # 最后一段以非质数结尾
                f[j][i] = sum(f[j - 1][t]
                              for t in range(i - min_length + 1)
                              if prime(s[t])) % M
    return f[k][n]
```

**③ 前缀和优化。** 内层的和是 `f[j-1][t]` 对合法起点 `t` 的前缀和，`i` 每右移一格只多一个起点：用 `acc` 累加，一格 `O(1)`。

```python
def beautiful_partitions(s, k, min_length):
    M = 10 ** 9 + 7
    n = len(s)
    prime = lambda c: c in '2357'
    f = [[0] * (n + 1) for _ in range(k + 1)]
    f[0][0] = 1
    for j in range(1, k + 1):
        acc = 0                            # f[j-1][t] 的前缀和
        for i in range(n + 1):
            t = i - min_length             # 最后一段从 t 开始
            if t >= 0 and prime(s[t]):
                acc += f[j - 1][t]
            if i > 0 and not prime(s[i - 1]):   # 最后一段以非质数结尾
                f[j][i] = acc % M
    return f[k][n]
```

**复杂度。** 时间 ① ② `O(kn²)`，③ `O(kn)`；空间 `O(kn)`。

**易错点。**
- ① ② 枚举所有起点：`O(kn²)`，`n = 1000` 时太慢，③ 用前缀和压掉内层循环。
- 最后一段起点 `t` 没有判质数：每一段必须以质数开头，`"23542185131"`、`k = 3`、`minLength = 2` 得 `5`，应为 `3`。
- ③ 里 `t` 是否在范围内的判断写成 `t > 0`：漏掉起点 `0`，`"23542185131"`、`k = 3`、`minLength = 2` 得 `0`，应为 `3`。

**追问。**
- 空间能压吗？：`f[j]` 只依赖 `f[j-1]`，可以滚动成两行。

**同模式。** LC 1473 粉刷房子 III、LC 1220 统计元音字母序列的数目
