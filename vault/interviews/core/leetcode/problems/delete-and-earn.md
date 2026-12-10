---
slug: delete-and-earn
---
## Q
**LC 740 删除并获得点数**｜Medium

每次选一个 `nums[i]` 获得其点数，并删除所有等于 `nums[i]±1` 的元素，求最大总点数。

## A
**一句话。** 选了数值 `x` 就一次拿走所有 `x`：`gain[x] += x` 把数值当房子排成一行，相邻数值互斥，转成直线打家劫舍 `rob(gain)`。

```python
def rob(nums):                    # 相邻两间不能同偷
    skip = take = 0               # 不偷 / 偷到当前这间的最优
    for x in nums:
        skip, take = max(skip, take), skip + x   # 偷 x 就要求前一间没偷：接 skip
    return max(skip, take)

def delete_and_earn(nums):        # 数值当房子，x 与 x±1 互斥
    gain = [0] * (max(nums) + 1)
    for x in nums:
        gain[x] += x              # 选了 x 就拿走所有 x
    return rob(gain)
```

**复杂度。** 时间 `O(n + max(nums))`，空间 `O(max(nums))`。

**易错点。**
- 收益只算 `x`：`gain[x] = x` 而不是累加，`[2,2,3,3,3,4]` 得 `6`，应为 `9`，要乘出现次数。
- `gain` 长度写成 `max(nums)`：`[3]` 下标越界，要开 `max(nums) + 1`。
- `rob` 里 `skip, take` 拆成两句赋值：`take` 用到新的 `skip`，`[2,3]` 得 `5`，应为 `3`。

**追问。**
- 还有别的写法吗？：按 `sorted(Counter(nums))` 的不同数值走，只有 `prev + 1 == v` 才互斥，不相邻就直接累加；不依赖值域（值域到 `10^9` 时只能这样），分支多一些。
- 规则改成 `x±2` 也要删除？：冲突范围变长，状态要多记一位。

**同模式。** LC 198 打家劫舍、LC 213 打家劫舍 II、LC 2320 统计放置房子的方式数、LC 983 最低票价
