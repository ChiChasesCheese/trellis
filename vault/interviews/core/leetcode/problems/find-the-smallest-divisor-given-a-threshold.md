---
slug: find-the-smallest-divisor-given-a-threshold
---
## Q
**LC 1283 使结果不超过阈值的最小除数**｜Medium

给正整数数组 `nums` 和阈值 `threshold`，选一个正整数除数，把每个数除以它（向上取整）后求和，要求和不超过阈值。求最小的除数。

## A
**一句话。** 除数越大和越小，具有单调性；开区间二分：`check(left)` 假、`check(right)` 真，找最小的可行除数。

```python
def smallest_divisor(nums, threshold):
    def check(d):                    # 除数 d 能否让和 <= threshold
        return sum((x + d - 1) // d for x in nums) <= threshold   # (x + d - 1) // d = ceil(x / d)
    left, right = 0, max(nums)       # check(0) 当假，check(max) 必真
    while left + 1 < right:
        mid = (left + right) // 2
        if check(mid):
            right = mid              # mid 可行，答案在 (left, mid]
        else:
            left = mid
    return right
```

**复杂度。** 时间 `O(n log max)`，空间 `O(1)`。

**易错点。**
- 向上取整写成 `x // d`：`[6,1]`、`threshold=3` 得 `2`，应为 `3`；要 `(x + d - 1) // d`。
- `left` 从 `1` 开始：`check(1)` 可能为真，破坏不变量，`[3]`、`threshold=3` 得 `2`，应为 `1`。
- 上界取 `sum(nums)`：`max(nums)` 已足够（此时每项都是 1），更紧。

**追问。**
- 这是哪一类二分？：「最小化满足条件的值」，对答案二分，判定函数单调。
- 和 LC 875 爱吃香蕉的珂珂有何关系？：几乎一样，除数 = 吃香蕉速度，阈值 = 小时数。
- 还有别的写法吗？：3.10+ 的 `bisect_left(range(1, max(nums) + 1), True, key=check) + 1`，一行，但面试里手写循环更稳。

**同模式。** LC 875 爱吃香蕉的珂珂、LC 1011 在 D 天内送达包裹的能力、LC 1482 制作 m 束花所需的最少天数
