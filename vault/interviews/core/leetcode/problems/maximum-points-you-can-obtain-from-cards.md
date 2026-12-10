---
slug: maximum-points-you-can-obtain-from-cards
---
## Q
**LC 1423 可获得的最大点数**｜Medium

一行卡牌，每次从开头或末尾拿一张，恰好拿 `k` 张，求点数之和的最大值。

## A
**一句话。** 留下的是长为 `n-k` 的连续中段，滑动窗口求最小窗口和，用总和减去它。

```python
def max_score(card_points, k):
    n = len(card_points)
    w = n - k                       # 留下的中段长度
    if w == 0:                      # 全拿，没有留下的窗口
        return sum(card_points)
    ans = inf                       # 最小窗口和
    cur = 0
    for i, x in enumerate(card_points):
        cur += x                    # 1. 入
        left = i - w + 1            # 窗口 [left, i] 恰有 w 个
        if left < 0:                # 窗口还没长到 w
            continue
        ans = min(ans, cur)         # 2. 更新答案
        cur -= card_points[left]    # 3. 出
    return sum(card_points) - ans
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`。

**易错点。**
- 窗口长度写成 `k`：留下的才是 `n-k`，写成 `k` 求的是「拿中间 `k` 张」。
- `k == n` 不特判：`[1,2]`、`k=2` 应得 `3`，窗口长为 `0`，`left = i + 1` 在最后一步越界。
- 每次贪心拿两端较大的：`[1,2,3,4,5,6,1]`、`k=3` 得 `6`，应为 `12`。

**追问。**
- 还有别的写法吗？：先单独算前 `w` 个的和，再 `for i in range(w, n)` 做 `cur += a[i] - a[i - w]`，少一个 `continue`，但初始窗口要写两遍。
- 怎么还原具体拿法？：记录最小窗口起点 `s`，左边拿 `s` 张，右边拿 `k-s` 张。
- 两人轮流拿？：变成区间 DP `dp[l][r]`，见 LC 486 预测赢家。

**同模式。** LC 643 子数组最大平均数 I、LC 1658 将 x 减到 0 的最小操作数、LC 1004 最大连续 1 的个数 III、LC 209 长度最小的子数组、LC 486 预测赢家
