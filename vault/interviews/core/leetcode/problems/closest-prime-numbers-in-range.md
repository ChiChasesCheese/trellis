---
slug: closest-prime-numbers-in-range
---
## Q
**LC 2523 范围内最接近的两个质数**｜Medium

在 `[left, right]` 内找两个质数 `a < b`，使 `b - a` 最小，并列取 `a` 最小的一对；凑不出返回 `[-1, -1]`。

## A
**一句话。** 埃氏筛一边筛一边把区间内的质数追加进 `primes`，最优一定是相邻质数对，`pairwise` 扫一遍取差最小、先出现的。

```python
def closest_primes(left, right):
    is_prime = [False] * 2 + [True] * (right - 1)  # 0、1 非质数
    primes = []
    for i in range(2, right + 1):
        if is_prime[i]:
            if i >= left:
                primes.append(i)     # 只收区间内的质数
            for j in range(i * i, right + 1, i):
                is_prime[j] = False  # 更小的倍数早被划掉
    if len(primes) < 2:
        return [-1, -1]
    # min 遇并列取第一个，即 a 最小的一对
    a, b = min(pairwise(primes), key=lambda t: t[1] - t[0])
    return [a, b]
```

**复杂度。** 时间 `O(R log log R)`，空间 `O(R)`。

**易错点。**
- 忘清 `0` 和 `1`（`is_prime` 全是 `True`）：这里从 `2` 开始循环，碰不到；若筛完再从 `left` 起收质数，`left=1, right=3` 会返回 `[1, 2]`，应为 `[2, 3]`。
- 忘了 `i >= left`：`left=5, right=7` 把 `2`、`3` 也收进来，返回 `[2, 3]`，应为 `[5, 7]`。
- 质数不足两个：要返回 `[-1, -1]`，不是空列表。

**追问。**
- `right` 到 `10^12` 但区间很短？：分段筛，只开区间长度的数组，用 `<= √right` 的数当筛子。
- 能提前结束吗？：扫到差 `<= 2` 的一对就可直接返回，不可能更小。
- 还有别的写法吗？：`bytearray` 切片赋值 `sieve[p*p::p] = bytes(cnt)` 一次划掉整串倍数，外层只到 `isqrt(right)`，之后用推导式取区间内的质数，更快，但切片长度 `cnt` 要自己算。

**同模式。** LC 204 计数质数、LC 762 二进制表示中质数个数的数字、LC 866 回文质数
