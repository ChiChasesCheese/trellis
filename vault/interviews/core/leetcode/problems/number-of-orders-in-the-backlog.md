---
slug: number-of-orders-in-the-backlog
---
## Q
**LC 1801 积压订单中的订单总数**｜Medium

订单 `[price, amount, type]` 按时间到达，`type` 0 是买单、1 是卖单。买单和积压里最便宜的卖单成交（要求卖价 ≤ 买价），卖单和出价最高的买单成交（要求买价 ≥ 卖价），每次成交量取两边较小者，没成交完的进积压。返回最后积压的总数量 `mod 1e9+7`。

## A
**一句话。** 积压的买单放大根堆（3.14 的 `heappush_max`）、卖单放小根堆；新订单一直吃对面的堆顶，直到价格对不上或数量用完，剩下的进自己的堆。

```python
def get_number_of_backlog_orders(orders):
    buy, sell = [], []    # 最大堆、最小堆，元素 (价格, 数量)
    for price, amt, kind in orders:
        if kind == 0:     # 买单：吃最便宜的卖单
            while amt and sell and sell[0][0] <= price:
                p, a = heappop(sell)
                take = min(amt, a)         # 整块成交
                amt -= take
                if a > take:               # 卖单没吃完，放回
                    heappush(sell, (p, a - take))
            if amt:
                heappush_max(buy, (price, amt))
        else:             # 卖单：吃出价最高的买单
            while amt and buy and buy[0][0] >= price:
                p, a = heappop_max(buy)
                take = min(amt, a)
                amt -= take
                if a > take:
                    heappush_max(buy, (p, a - take))
            if amt:
                heappush(sell, (price, amt))
    return sum(a for _, a in buy + sell) % (10**9 + 7)   # 两个堆里剩下的数量之和
```

**复杂度。** 时间 `O(n log n)`：每轮成交要么吃光一张积压单，要么用完新单（至多放回一次）；空间 `O(n)`。

**易错点。**
- 一个单位一个单位地成交：`amount` 可到 `10⁹`，每次取 `min(amt, 堆顶数量)` 整块成交。
- 买单堆混用 `heappush` 放回余量：最大堆被弄乱，`[[1,2,0],[3,2,0],[1,1,1],[3,1,1]]` 得 `4`，应为 `2`；最大堆一律用 `*_max`。
- 中途对数量取模：取模后再比大小会算错，只在最后求和时取模。

**追问。**
- 撮合引擎还要撤单？：堆里删不了中间元素，用懒删除（撤单只记标记，弹到堆顶时跳过），或每个价位一个先进先出队列、价位放有序结构。
- 同价位要先到先成交？：堆元素加到达序号 `(价格, 序号, 数量)`，同价按序号出。
- 平台不到 3.14？：没有 `*_max`，买单存 `(-price, amt)` 进小根堆，比较和求和时再取负。

**同模式。** LC 703 数据流中的第 K 大元素、LC 1834 单线程 CPU、LC 295 数据流的中位数
