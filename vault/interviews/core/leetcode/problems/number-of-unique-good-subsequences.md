---
slug: number-of-unique-good-subsequences
---
## Q
**LC 1987 不同的好子序列数目**｜Hard

二进制字符串 `binary`。"好"子序列是非空、没有前导零的子序列（`"0"` 本身也算好）。求**不同**的好子序列个数，对 `10^9 + 7` 取模。

## A
**一句话。** 按结尾字符分类计数：`dfs(i, 1)` 为 `binary[:i]` 里以 `1` 结尾的好子序列数，`dfs(i, 0)` 为以 `0` 结尾且以 `1` 开头的个数；`binary[i-1]` 接到所有已有子序列后面，并把旧的同结尾计数替换掉去重。

```mermaid
flowchart TD
    A["读到 1"] --> B["end1 加 end0 再加 1"]
    C["读到 0"] --> D["end0 加 end1"]
    B --> E["三项相加得答案"]
    D --> E
```

**① 记忆化搜索。**

```python
def number_of_unique_good_subsequences(binary):
    M = 10 ** 9 + 7
    @cache
    def dfs(i, c):               # binary[:i] 里以 1 开头、以 c 结尾的不同子序列数
        if i == 0:
            return 0             # 空串：没有
        x = int(binary[i - 1])
        if x != c:
            return dfs(i - 1, c) # 新字符不是结尾 c：不变
        res = dfs(i - 1, 0) + dfs(i - 1, 1)   # 接在所有已有子序列后，替换旧的同结尾计数
        if x == 1:
            res += 1             # 单独的 "1"
        return res % M           # x == 0 不加：以 0 开头的不算
    has0 = 1 if '0' in binary else 0          # 单独的 "0"
    return (dfs(len(binary), 0) + dfs(len(binary), 1) + has0) % M
```

**② 递推。** `dfs(i, c)` 换成 `f[i][c]`，出口变成第 0 行全 `0`，`i` 从小到大填。

```python
def number_of_unique_good_subsequences(binary):
    M = 10 ** 9 + 7
    f = [[0, 0] for _ in range(len(binary) + 1)]   # 出口 dfs(0, c) = 0
    for i, ch in enumerate(binary, 1):
        f[i] = f[i - 1].copy()                    # 另一个结尾不变
        if ch == '1':
            f[i][1] = (f[i - 1][0] + f[i - 1][1] + 1) % M   # +1 是单独的 "1"
        else:
            f[i][0] = (f[i - 1][0] + f[i - 1][1]) % M       # 以 0 开头的不算
    has0 = 1 if '0' in binary else 0              # 单独的 "0"
    return (f[-1][0] + f[-1][1] + has0) % M
```

**③ 空间优化。** 每步只改一个结尾的计数，其余原样继承，两个变量就够。

```python
def number_of_unique_good_subsequences(binary):
    M = 10 ** 9 + 7
    end0 = end1 = 0           # 以 0 / 1 结尾且以 1 开头的不同子序列数
    has0 = 0                  # 单独的 "0"
    for c in binary:
        if c == '1':
            end1 = (end0 + end1 + 1) % M   # +1 是单独的 "1"
        else:
            end0 = (end0 + end1) % M       # 以 0 开头的不算
            has0 = 1
    return (end0 + end1 + has0) % M
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- 读到 `0` 时也加 `1`（把 `0` 接到空序列后面）：会产生前导零的 `"0…"`，`"001"` 得 `6`，应为 `2`；`"0"` 只单独算一个，用 `has0`。
- ③ 新值写成 `end1 += end0 + end1 + 1`：不同子序列要用"替换"而不是"累加"，旧的同结尾序列已被新的包含，`"11"` 得 `3`，应为 `2`。
- ① 递归深度：`n` 到 `10^5`，`n = 2000` 就超过 1000 层报 `RecursionError`，提交时用 ② 或 ③。

**追问。**
- 这是不同子序列的哪个题？：LC 940 "不同的子序列 II" 的二进制特化，去重的思路一样，结尾字符相同时用新值替换旧值。

**同模式。** LC 115 不同的子序列、LC 940 不同的子序列 II、LC 730 统计不同回文子序列
