---
slug: count-primes
---
## Q
**LC 204 计数质数**｜Medium

返回严格小于 `n` 的质数个数，`n` 最大 `5×10^6`。

## A
**一句话。** 埃氏筛：从小到大扫，遇到仍是质数的 `i` 就划掉 `i*i` 起的所有倍数，最后数还剩几个 `True`。

```python
def count_primes(n):
    is_prime = [False] * 2 + [True] * (n - 2)   # 0 和 1 不是质数
    for i in range(2, n):
        if is_prime[i]:
            for j in range(i * i, n, i):  # 更小的倍数早被划掉
                is_prime[j] = False
    return sum(is_prime)
```

**复杂度。** 时间 `O(n log log n)`，空间 `O(n)`。

**易错点。**
- 数组开成 `n + 1`：「小于 `n`」不含 `n`，`n = 2` 应返回 `0`，会得 `1`。
- 忘了把 `0` 和 `1` 置为非质数（整个数组初值全 `True`）：`n = 3` 得 `3`，应为 `1`（只有 `2`）。
- 内层起点写成 `i * i + 1`：`i = 2`、`n = 10` 时漏划 `4`，得 `5`，应为 `4`。

**追问。**
- 内存装不下怎么办？：分段筛，先筛出 `sqrt(n)` 以内的质数，再分块划。
- 判断单个很大的数是否质数？：试除到 `sqrt`，或 Miller-Rabin。
- 还有别的写法吗？：`bytearray` 加切片赋值 `p[i*i::i] = bytes(len(range(i*i, n, i)))`，一次划掉整串倍数，外层 `i` 只到 `isqrt(n - 1)`，内层循环交给 C，`n = 5×10^6` 也很快。

**同模式。** LC 263 丑数、LC 264 丑数 II、LC 1175 质数排列、LC 762 二进制表示中质数个数的数字
