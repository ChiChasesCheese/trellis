---
slug: valid-perfect-square
---
## Q
**LC 367 有效的完全平方数**｜Easy

给正整数 `num`，不用内置开方函数，判断它是否是某个整数的平方。

## A
**一句话。** 谓词 `x * x >= num` 把 `[1, num]` 染成 红…红蓝…蓝，二分找第一个蓝，再看它的平方是否恰好等于 `num`。

```python
def is_perfect_square(num):
    left, right = 0, num + 1        # 开区间；0 必红，num 必蓝
    while left + 1 < right:
        mid = (left + right) // 2
        if mid * mid >= num:        # 蓝：平方不小于 num
            right = mid
        else:
            left = mid
    return right * right == num     # 第一个蓝是它才算
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- 只找第一个蓝不验证：`num = 2` 第一个蓝是 `2`，`2 * 2 = 4 != 2`，答案是 `False`，不验证会得 `True`。
- 用浮点 `sqrt` 再取整比较：大数时精度不够。
- 把 `mid * mid` 当作可能溢出：Python 整数不会，但 C++/Java 里要用 `mid <= num / mid` 的写法。

**追问。**
- 还有什么方法？：牛顿迭代 `x = (x + num // x) // 2`，收敛更快；或利用「前 `k` 个奇数之和是 `k²`」做减法。
- 还有别的写法吗？：在 `[1, num]` 上找平方恰为 `num` 的数，`lo <= hi` 的闭区间写法，相等就返回；上界取 `num // 2 + 1` 即可（`num > 1`）。

**同模式。** LC 69 x 的平方根、LC 35 搜索插入位置、LC 744 寻找比目标字母大的最小字母、LC 704 二分查找
