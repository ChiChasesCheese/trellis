---
id: lct-learn-data-structures-0-2-2
node: data-structures.0.2.2
type: qa
step: 1
---
## Q
**常用数据结构 › 常用枚举技巧 › 枚举中间 › 进阶**｜学习卡

套路是什么？

## A
**场景。** 你在分析社交网络，要数有多少条「A 认识 B、B 认识 C」的三人链。从 A 和 C 两头去配很乱，固定中间的 B 之后，左右两边怎么就互不相干了？
**一句话。** 答案围绕一个「中间元素」搭起来时，枚举这个中间元素，把它左边和右边各自已知的信息（前后缀计数表，或两侧的连通块）乘起来累加（枚举中间，enumerate the middle）。
**一眼认出。** 要选三个（或形如 `ab?ba` 的五个）位置，其中一个夹在另外两边之间；答案是「左边方案数 × 右边方案数」；两侧的状态种类很少（字符集、数字对、连通块）；树上问路径恰好经过某类点一次。

**例子。** LC 2484：数字串 `s = "103301"`，数长度为 5 的回文子序列。长度 5 的回文形如 `ab?ba`，枚举中间的 `?`。

- 中间取下标 2（`3`）：左边 `"10"` 里子序列 `10` 有 1 个；右边 `"301"` 里要的是反过来的 `01`，有 1 个，贡献 `1 × 1`。
- 中间取下标 3（`3`）：左边 `"103"` 里 `10` 有 1 个；右边 `"01"` 里 `01` 有 1 个，贡献 `1`。
- 其他下标左右两侧凑不出一对，共 `2` 个：`10301`（用第一个 3）和 `10301`（用第二个 3），下标不同算两个。
- 两位数字只有 100 种，所以左右各维护一张 100 项的计数表，向右移动中间时增量更新。

```python
def count_palindromes(s):          # LC 2484
    MOD = 10**9 + 7
    suf, suf2 = [0] * 10, [0] * 100   # 右侧：单个数字、数字对
    for d in map(int, reversed(s)):
        for e in range(10):
            suf2[d * 10 + e] += suf[e]    # d 在前、e 在后
        suf[d] += 1
    ans = 0
    pre, pre2 = [0] * 10, [0] * 100   # 左侧：单个数字、数字对
    for d in map(int, s):             # s[i] 当中间
        suf[d] -= 1                   # 先把 s[i] 移出右侧
        for e in range(10):
            suf2[d * 10 + e] -= suf[e]    # 撤销以 s[i] 开头的对
        for p in range(100):          # 左 ab 配右 ba
            ans += pre2[p] * suf2[p % 10 * 10 + p // 10]
        for e in range(10):
            pre2[e * 10 + d] += pre[e]    # e 在前、d 在后
        pre[d] += 1
    return ans % MOD

def count_palindromic_subsequence(s):   # LC 1930
    ans = 0
    for c in set(s):
        i, j = s.find(c), s.rfind(c)  # 两端取最外层的 c
        ans += len(set(s[i + 1:j]))   # 中间不同字母各一个
    return ans

def count_paths(n, edges):         # LC 2867
    prime = [False, False] + [True] * (n - 1)
    for i in range(2, n + 1):      # 埃氏筛
        if prime[i]:
            for j in range(i * i, n + 1, i):
                prime[j] = False
    fa = list(range(n + 1))
    size = [1] * (n + 1)

    def find(x):
        while fa[x] != x:
            fa[x] = fa[fa[x]]      # 路径减半
            x = fa[x]
        return x

    g = [[] for _ in range(n + 1)]
    for a, b in edges:
        g[a].append(b)
        g[b].append(a)
        if not prime[a] and not prime[b]:   # 非质数合成一块
            ra, rb = find(a), find(b)
            if ra != rb:
                fa[ra] = rb
                size[rb] += size[ra]

    ans = 0
    for p in range(2, n + 1):      # 质数 p 当中间
        if not prime[p]:
            continue
        acc = 1                    # p 自己作为一端
        for v in g[p]:
            if not prime[v]:
                s = size[find(v)]
                ans += acc * s     # 新块与 p 和之前各块配对
                acc += s
    return ans
```

**要点。**
- **为什么枚举中间：** 固定中间后，左右两侧互相独立，答案是「左边的方案数 × 右边的方案数」，原本要同时选好几个位置的问题拆成两边各自的计数。
- **前后缀计数表：** 向右移动中间时，把它从右表移出、再并入左表，每步只改常数项；表大小由字符集决定（数字对 100 种），总时间 `O(100n)`，比 `O(n²)` 的区间 DP 快。
- **LC 1930 是最简单的版本：** 回文 `aba` 的中间字母是任意一个，反过来枚举两端字母 `c`，取它第一次和最后一次出现的位置，两者之间有几种不同字母就有几个回文；LC 2484 数的是下标组合、不去重，所以改用计数表相乘。
- **树上的中间是质数结点：** LC 2867 里合法路径恰有一个质数，枚举这个质数 `p`，非质数结点用并查集合成块，路径的两端在 `p` 相邻的不同块里（或一端是 `p`），按块大小两两相乘。

**易错点。**
- **LC 2484 移出 `s[i]` 的顺序：** 先 `suf[d] -= 1` 再撤销 `suf2`，否则 `(d, d)` 这一对会把 `s[i]` 自己也算进去。
- **右边配对方向：** 左边是 `ab`，右边要的是 `ba`，下标是 `b*10+a`，不是同一个 `p`。
- **LC 1930 数的是不同回文串：** 同一个 `aba` 用不同下标也只算一个，所以用「两端字母加中间不同字母」数，不能数下标组合。
- **LC 2867 并查集合并带质数的边：** 质数必须留在块外，否则一条路径里会有两个质数。

**对应题目。** LC 2484 统计回文子序列数目、LC 2867 统计树中的合法路径数目（简单版 LC 1930 长度为 3 的不同回文子序列）
