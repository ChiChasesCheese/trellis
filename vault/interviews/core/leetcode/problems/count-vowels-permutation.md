---
slug: count-vowels-permutation
---
## Q
**LC 1220 统计元音字母序列的数目**｜Hard

长度为 `n` 的字符串只含小写元音，且满足：`a` 后只能是 `e`；`e` 后只能是 `a` 或 `i`；`i` 后不能是 `i`；`o` 后只能是 `i` 或 `u`；`u` 后只能是 `a`。求这样的字符串个数，对 `10^9 + 7` 取模。

## A
**一句话。** 矩阵快速幂优化 DP：`dfs(i, c)` 是长度 `i`、以元音 `c` 结尾的个数，等于所有允许接在 `c` 前面的字母的 `dfs(i-1, ·)` 之和；每步转移相同，写成矩阵后用快速幂跳 `n - 1` 步。

**图解。** 箭头是允许的相邻关系，每个字母的新方案数等于所有指向它的字母的旧方案数之和。

```mermaid
flowchart TB
    a["a"] --> e["e"]
    e --> a
    e --> i["i"]
    i --> a
    i --> e
    i --> o["o"]
    i --> u["u"]
    o --> i
    o --> u
    u --> a
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class i hot
```

**① 记忆化搜索。**

```python
def count_vowel_permutation(n):
    MOD = 10 ** 9 + 7
    # 0..4 = a e i o u；pre[c]：能接在 c 前面的字母
    pre = [[1, 2, 4], [0, 2], [1, 3], [2], [2, 3]]
    @cache
    def dfs(i, c):              # 长度为 i、以 c 结尾的个数
        if i == 1:
            return 1            # 长度为 1：每个元音一种
        return sum(dfs(i - 1, p) for p in pre[c]) % MOD
    return sum(dfs(n, c) for c in range(5)) % MOD
```

**② 递推。** `dfs(i, c)` 换成 `f[i][c]`，出口是第 1 行全 `1`，`i` 从小到大填；每步 `O(5)`，总 `O(n)`。

```python
def count_vowel_permutation(n):
    MOD = 10 ** 9 + 7
    pre = [[1, 2, 4], [0, 2], [1, 3], [2], [2, 3]]
    f = [[1] * 5 for _ in range(n + 1)]      # 出口：第 1 行全 1
    for i in range(2, n + 1):
        for c in range(5):
            f[i][c] = sum(f[i - 1][p] for p in pre[c]) % MOD
    return sum(f[n]) % MOD
```

**③ 矩阵快速幂。** 每步都是同一个 `5×5` 矩阵 `A`（`A[c][p] = 1` 表示 `p` 能接在 `c` 前面）乘上一步的向量，`n - 1` 步就是 `A^(n-1)`，快速幂只做 `log n` 轮。

```python
def count_vowel_permutation(n):
    MOD = 10 ** 9 + 7
    pre = [[1, 2, 4], [0, 2], [1, 3], [2], [2, 3]]
    A = [[int(p in pre[c]) for p in range(5)] for c in range(5)]
    def mul(X, Y):
        return [[sum(a * b for a, b in zip(row, col)) % MOD
                 for col in zip(*Y)] for row in X]
    vec = [[1] for _ in range(5)]            # 长度为 1：每个元音一种
    p = n - 1
    while p:                                 # 快速幂：log n 轮
        if p & 1:
            vec = mul(A, vec)
        A = mul(A, A)
        p >>= 1
    return sum(x[0] for x in vec) % MOD
```

**复杂度。** 时间 ① ② `O(n)`，③ `O(log n)`（`5×5` 矩阵乘法为常数）；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 转移表漏一项：`pre[0]`（谁能接在 `a` 前）漏掉 `i`，`n=2` 得 `9`，应为 `10`；`n=5` 得 `50`，应为 `68`。
- 少取模：每一项都要取模，否则大整数在其他语言里溢出。
- ① 递归深度是 `n`：每层两个栈帧，`n=1000` 超过 Python 默认的递归上限，实测 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 只要 `n` 不大？：把五个变量滚动更新就够，`a, e, i, o, u = e + i + u, a + i, e + o, i, i + o`，`O(n)`、空间 `O(1)`。
- 规则表要变怎么办？：只改 `pre` 邻接表，转移写成「对每个允许的前驱求和」，矩阵跟着 `pre` 生成。

**同模式。** LC 935 骑士拨号器、LC 1137 第 N 个泰波那契数、LC 70 爬楼梯
