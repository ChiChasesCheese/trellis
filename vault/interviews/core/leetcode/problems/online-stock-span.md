---
slug: online-stock-span
---
## Q
**LC 901 股票价格跨度**｜Medium

设计 `next(price)`：返回从今天往前连续股价都 `≤` 今天的天数（含今天）。

## A
**一句话。** 找左边第一个不小于今天的价格：单调栈存下标，今天先弹掉被它挡住的，弹完后栈顶就是答案，跨度是下标差。

```python
class StockSpanner:
    def __init__(self):
        self.prices = []
        self.st = []                 # 下标；价格从栈底到栈顶递减

    def next(self, price):
        i = len(self.prices)         # 今天的下标
        self.prices.append(price)
        while self.st and self.prices[self.st[-1]] <= price:
            self.st.pop()            # 被今天挡住，不会再是别人的答案
        span = i - self.st[-1] if self.st else i + 1   # 空栈：前面全 <= 今天，含自己共 i + 1
        self.st.append(i)
        return span
```

**复杂度。** 均摊 `O(1)` 每次，空间 `O(n)`。

**易错点。**
- 弹栈条件写成 `<`：相等的价格也要计入跨度，`[5, 5]` 第二天应为 `2`。
- 栈里只存价格：弹出后丢了位置，求不出跨度，要存下标再用当天下标相减。
- 栈空时跨度写成 `i`：`[100]` 第一天应得 `1`，要 `i + 1`。

**追问。**
- 还有别的写法吗？：栈存 `(价格, 跨度)`，弹出时把被吞掉的跨度加到今天身上，不用记下标，也不用另存价格列表。
- 为什么均摊 `O(1)`？：每个价格只入栈、出栈各一次。

**同模式。** LC 739 每日温度、LC 84 柱状图中最大的矩形、LC 1475 商品折扣后的最终价格
