---
slug: decode-ways
---
## Q
**LC 91 解码方法**｜Medium

`"1"→A … "26"→Z`，给只含数字的字符串 `s`（可能有前导零），求解码方案数，无合法解码返回 `0`。

## A
**一句话。** 划分型 DP：`dfs(i)` 是前 `i` 位的解码方案数，枚举最后一段长 `L`（`1` 或 `2`），这段合法就加 `dfs(i-L)`。

**① 记忆化搜索。**

```python
def num_decodings(s):
    @cache
    def dfs(i):                  # s[:i] 的解码方案数
        if i == 0:
            return 1             # 空串：一种
        res = 0
        for L in (1, 2):         # 最后一段长 L
            # 最后一段是 s[i-L:i]：不能前导零，且值 <= 26
            if L <= i and s[i - L] != "0" and int(s[i - L:i]) <= 26:
                res += dfs(i - L)
        return res
    return dfs(len(s))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，出口变成 `f[0] = 1`，`i` 从小到大填。

```python
def num_decodings(s):
    n = len(s)
    f = [0] * (n + 1)    # f[i]：s[:i] 的解码方案数
    f[0] = 1             # 出口 dfs(0) = 1
    for i in range(1, n + 1):
        for L in (1, 2):     # 最后一段长 L
            # 最后一段是 s[i-L:i]：不能前导零，且值 <= 26
            if L <= i and s[i - L] != "0" and int(s[i - L:i]) <= 26:
                f[i] += f[i - L]
    return f[n]
```

**③ 空间优化。** `f[i]` 只读 `f[i-1]`、`f[i-2]`，用两个变量往后滚。

```python
def num_decodings(s):
    a, b = 0, 1                  # f[i-2]、f[i-1]，从 i = 1 起（f[-1] 记 0）
    for i in range(1, len(s) + 1):
        c = 0                    # f[i]
        for L, g in ((1, b), (2, a)):    # 最后一段长 L，对应 f[i-L]
            if L <= i and s[i - L] != "0" and int(s[i - L:i]) <= 26:
                c += g
        a, b = b, c
    return b
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 不查前导零：`"10"` 得 `2`，应为 `1`；`"06"` 得 `2`，应为 `0`。
- ① 漏了 `@cache`：同一个 `dfs(i)` 被反复算，`"1" * 30` 要调用 `3524577` 次。
- 漏掉 `L <= i`：`"27"` 在 `i = 1` 取到空切片，`int("")` 报错，应为 `1`。
- 两位只判 `>= 10` 不判 `<= 26`：`"27"` 得 `2`，应为 `1`。

**追问。**
- 为什么 `f[0] = 1`？：空串有一种解码（什么都不译），否则整段一次译完时 `f[i-L]` 会是 `0`。
- 带通配符 `*`（LC 639）？：每位的合法个数代替 `0/1`，结果对 `10^9+7` 取模。

**同模式。** LC 70 爬楼梯、LC 639 解码方法 II、LC 131 分割回文串
