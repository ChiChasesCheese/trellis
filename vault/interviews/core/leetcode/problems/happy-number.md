---
slug: happy-number
---
## Q
**LC 202 快乐数**｜Easy

反复把 `n` 替换成各位数字的平方和，若最终变成 `1` 就是快乐数，否则会进入死循环。判断 `n` 是否快乐数。

## A
**一句话。** 数字平方和序列要么到 `1` 要么成环，用快慢指针判环：慢走一步、快走两步，先移动再判相遇，相遇处是 `1` 才是快乐数。

```python
def is_happy(n):
    def step(x):
        total = 0
        while x:
            x, d = divmod(x, 10)
            total += d * d
        return total

    slow = fast = n
    while True:
        slow = step(slow)          # 慢一步
        fast = step(step(fast))    # 快两步
        if slow == fast:           # 先移动再判相遇
            return slow == 1       # 1 的下一步还是 1，自成一环
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- 先判相遇再移动：`slow = fast = n` 起点就相等，`19` 直接返回，得 `false`，应为 `true`。
- 不判环：`n = 2` 会无限循环。
- 相遇就返回 `true`：`n = 2` 也会相遇，要看相遇处是不是 `1`。

**追问。**
- 还有别的写法吗？：用集合记录见过的值，再次出现就是环，空间 `O(log n)`。
- 为什么序列不会无限增大？：`n` 过一步后很快压到三位数以内（不超过 `810`），必然重复或到 `1`。

**同模式。** LC 141 环形链表、LC 142 环形链表 II、LC 287 寻找重复数
