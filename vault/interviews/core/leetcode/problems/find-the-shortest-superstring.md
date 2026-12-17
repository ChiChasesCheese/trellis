---
slug: find-the-shortest-superstring
---
## Q
**LC 943 最短超级串**｜Hard

给互不相同的字符串数组 `words`（`n ≤ 12`，其中没有字符串是另一个的子串），返回包含所有 `words[i]` 作为子串的最短字符串，答案不唯一时返回任意一个。

## A
**一句话。** 先算出任意两词的重叠长度，问题变成最短哈密顿路径：状态压缩 DP，`dfs(mask, j)` 是覆盖 `mask`、以 `j` 结尾时能省下的最大重叠，`j` 前面那个词 `i` 在 `mask ^ 1 << j` 里，再倒推顺序拼接。

**共用预处理。** 两个版本都要的预处理：重叠表，以及由 `val(mask, j)` 倒推顺序、拼出字符串。

```python
def overlaps(words):
    def overlap(a, b):           # a 的后缀 = b 的前缀 的最长长度
        for k in range(min(len(a), len(b)) - 1, 0, -1):
            if a.endswith(b[:k]):
                return k
        return 0
    return [[overlap(a, b) for b in words] for a in words]

def build(words, ov, val):       # val(mask, j)：覆盖 mask、以 j 结尾省下的长度
    n = len(words)
    mask = (1 << n) - 1
    j = max(range(n), key=lambda j: val(mask, j))
    order = []
    while mask:                  # 沿着取到最大值的前驱倒推顺序
        order.append(j)
        prev = mask ^ 1 << j
        i = next((i for i in range(n) if prev >> i & 1
                  and val(prev, i) + ov[i][j] == val(mask, j)), -1)
        mask, j = prev, i
    order.reverse()
    res = words[order[0]]
    for a, b in pairwise(order):
        res += words[b][ov[a][b]:]   # 只拼上不重叠的部分
    return res
```

**① 记忆化搜索。**

```python
def shortest_superstring(words):
    n = len(words)
    ov = overlaps(words)

    @cache
    def dfs(mask, j):            # 覆盖 mask、以 j 结尾，省下的最大长度
        if mask == 1 << j:
            return 0             # 只有 j 一个词，没有重叠可省
        prev = mask ^ 1 << j     # 去掉 j，前一个词 i 在 prev 里
        return max(dfs(prev, i) + ov[i][j]
                   for i in range(n) if prev >> i & 1)
    return build(words, ov, dfs)
```

**② 递推。** `dfs(mask, j)` 换成 `f[mask][j]`，出口 `f[1 << j][j] = 0`；`mask ^ 1 << j` 比 `mask` 小，`mask` 从小到大填。

```python
def shortest_superstring(words):
    n = len(words)
    ov = overlaps(words)
    f = [[0] * n for _ in range(1 << n)]   # 出口 dfs(1 << j, j) = 0
    for mask in range(1, 1 << n):
        for j in range(n):
            prev = mask ^ 1 << j
            if mask >> j & 1 and prev:
                f[mask][j] = max(f[prev][i] + ov[i][j]
                                 for i in range(n) if prev >> i & 1)
    return build(words, ov, lambda mask, j: f[mask][j])
```

**复杂度。** 时间 `O(2^n · n²)`；空间 ① ② `O(2^n · n)`，没有 ③。

**易错点。**
- 把重叠取成整个较短串：重叠必须小于较短串长度，`k` 从 `min(len) - 1` 开始。
- 用贪心每次拼重叠最大的一对：局部最优不是全局最优，要枚举顺序，即最短哈密顿路径。

**追问。**
- 为什么「最短」等价于「重叠和最大」？：串长 = 各词长度之和 − 相邻重叠和，长度和固定。
- 有子串关系的词怎么办？：先删掉被别的词包含的词，否则重叠模型不成立。

**同模式。** LC 847 访问所有节点的最短路径、LC 1125 最小的必要团队、LC 980 不同路径 III
