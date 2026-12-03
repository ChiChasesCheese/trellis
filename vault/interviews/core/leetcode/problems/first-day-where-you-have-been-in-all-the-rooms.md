---
slug: first-day-where-you-have-been-in-all-the-rooms
---
## Q
**LC 1997 访问完所有房间的第一天**｜Medium

访问房间 `i`：次数为奇数则次日去 `nextVisit[i]`，为偶数则次日去 `i+1`（`nextVisit[i] <= i`）。求第一次访问完所有房间的日期，对 `10^9+7` 取余。

## A
**一句话。** 前缀和优化 DP：`f[i]` 是首次到 `i` 后再过几天首次到 `i+1`，被送回 `nv` 要把 `nv..i-1` 再走一遍，`f[i] = 2 + s[i] - s[nv]`，`s` 是 `f` 的前缀和。

```python
def first_day_been_in_all_rooms(next_visit):
    MOD = 10**9 + 7
    n = len(next_visit)
    s = [0] * n                   # s[i] = f[0]+...+f[i-1]
    for i in range(n - 1):
        # f：首次到房间 i 之后，再过几天首次到 i + 1
        # = 1（被送回 nv）+ 重走 nv..i-1 + 1（走到 i+1）
        nv = next_visit[i]
        f = (2 + s[i] - s[nv]) % MOD
        s[i + 1] = (s[i] + f) % MOD
    return s[n - 1]               # 总天数 = f[0..n-2] 之和
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 漏减 `s[nv]`，写成 `2 + s[i]`：`[0,1,2,0]` 得 `14`，应为 `6`。
- 取模后的差为负：Python 的 `%` 安全；C++ / Java 要写 `(… + MOD) % MOD`。
- 答案取 `s[n]`：下标越界，应为 `s[n - 1]`，到最后一间那天就访问完了。

**追问。**
- 怎么验证推导？：小 `n` 直接模拟（记每间访问次数，按奇偶决定下一间），与公式比较。
- 还有别的写法吗？：直接记首次到房间 `i` 的日期 `first[i+1] = 2 * first[i] - first[nv] + 2`，是前缀和的差分，等价，免去 `f`。

**同模式。** LC 70 爬楼梯、LC 509 斐波那契数、LC 1137 第 N 个泰波那契数、LC 873 最长的斐波那契子序列的长度
