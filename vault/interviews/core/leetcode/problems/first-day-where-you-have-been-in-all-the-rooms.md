---
slug: first-day-where-you-have-been-in-all-the-rooms
---
## Q
**LC 1997 访问完所有房间的第一天**｜Medium

访问房间 `i`：次数为奇数则次日去 `nextVisit[i]`，为偶数则次日去 `i+1`（`nextVisit[i] <= i`）。求第一次访问完所有房间的日期，对 `10^9+7` 取余。

## A
**一句话。** 前缀和优化 DP：`dfs(i)` 是首次到房间 `i` 后再过几天首次到 `i+1`，被送回 `nv` 要把 `nv..i-1` 再走一遍，`dfs(i) = 2 + Σ dfs(nv..i-1)`；区间和换成前缀和 `s[i] - s[nv]`。

**① 记忆化搜索。**

```python
def first_day_been_in_all_rooms(next_visit):
    MOD = 10**9 + 7
    n = len(next_visit)
    @cache
    def dfs(i):                  # 首次到房间 i 后，再过几天首次到 i + 1
        # = 1（被送回 nv）+ 重走 nv..i-1（dfs 之和）+ 1（走到 i+1）
        return (2 + sum(dfs(j) for j in range(next_visit[i], i))) % MOD
    return sum(dfs(i) for i in range(n - 1)) % MOD   # 总天数
```

**② 递推。** `dfs(i)` 换成 `f[i]`，`i` 从小到大填；区间 `nv..i-1` 每次现求和，`O(n)`。

```python
def first_day_been_in_all_rooms(next_visit):
    MOD = 10**9 + 7
    n = len(next_visit)
    f = [0] * n                  # f[i] = dfs(i)
    for i in range(n - 1):
        f[i] = (2 + sum(f[next_visit[i]:i])) % MOD
    return sum(f) % MOD
```

**③ 前缀和优化。** 区间和 `f[nv..i-1]` 换成 `s[i] - s[nv]`，每个状态 `O(1)`。

```python
def first_day_been_in_all_rooms(next_visit):
    MOD = 10**9 + 7
    n = len(next_visit)
    s = [0] * n                  # s[i] = f[0] + ... + f[i-1]
    for i in range(n - 1):
        f = (2 + s[i] - s[next_visit[i]]) % MOD
        s[i + 1] = (s[i] + f) % MOD
    return s[n - 1]              # 总天数 = f[0..n-2] 之和
```

**复杂度。** 时间 ① ② `O(n²)`，③ `O(n)`；空间 `O(n)`。

**易错点。**
- 漏减 `s[nv]`，写成 `2 + s[i]`：`[0,1,2,0]` 得 `14`，应为 `6`。
- ① 漏了 `@cache`：`[0] * 20` 的 `dfs` 要调用 524287 次，加了只要 19 次。
- 取模后的差为负：Python 的 `%` 安全；C++ / Java 要写 `(… + MOD) % MOD`。
- 答案取 `s[n]`：下标越界，应为 `s[n - 1]`，到最后一间那天就访问完了。

**追问。**
- 怎么验证推导？：小 `n` 直接模拟（记每间访问次数，按奇偶决定下一间），与公式比较。

**同模式。** LC 70 爬楼梯、LC 509 斐波那契数、LC 1137 第 N 个泰波那契数、LC 873 最长的斐波那契子序列的长度
