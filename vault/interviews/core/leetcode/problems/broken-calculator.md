---
slug: broken-calculator
---
## Q
**LC 991 坏了的计算器**｜Medium

计算器显示 `startValue`，只能做两种操作：乘 2、减 1。求变成 `target` 的最少操作次数。

## A
**一句话。** 倒着从 `target` 走回去：偶数就除以 2，奇数就加 1；降到不超过 `startValue` 后只能一路减 1，差几补几。

```python
def broken_calc(start_value, target):
    ops = 0
    while target > start_value:
        if target % 2:       # 奇数只能由减 1 得来：倒推加 1
            target += 1
        else:                # 偶数：倒推除以 2
            target //= 2
        ops += 1
    return ops + start_value - target   # 剩下全是减 1
```

**复杂度。** 时间 `O(log target)`，空间 `O(1)`。

**易错点。**
- 正着贪心（先乘到超过再减）：`5 → 10 → 9 → 8` 要 3 步，最优是 `5 → 4 → 8` 只要 2 步。
- 循环条件写成 `target != start_value`：`target` 比 `startValue` 小时会死循环，如从 `5` 到 `2`，倒推一直在 `2 → 1 → 2` 里转，小的一侧直接返回差值。

**追问。**
- 为什么偶数时一定先除？：倒推时先加两次再除（`(t+2)/2`）和先除再加一次（`t/2+1`）到同一个数，后者少一步，所以能除就除。
- 为什么倒着做？：正着走，乘和减的先后会影响后面每一步；倒着走，每一步只有一种不吃亏的选择。

**同模式。** LC 397 整数替换、LC 780 到达终点
