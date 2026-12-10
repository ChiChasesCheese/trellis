---
slug: maximum-number-of-events-that-can-be-attended
---
## Q
**LC 1353 最多可以参加的会议数目**｜Medium

`events[i] = [start, end]`，会议可在 `start..end` 中任意一天参加，每天最多一场。求最多能参加几场。

## A
**一句话。** 按天往后走，当天开始的会议结束日入最小堆，丢掉过期的，参加结束日最早的那场。

```python
def max_events(events):
    events.sort()                 # 按开始日排序
    h, i, day, ans = [], 0, 0, 0  # h：已开始会议的结束日
    while i < len(events) or h:   # 还有没入堆的会议，或堆里还有会
        if not h:
            day = events[i][0]    # 堆空：跳到下一场开始那天
        while i < len(events) and events[i][0] <= day:
            heappush(h, events[i][1])  # 今天可参加的入堆
            i += 1
        while h and h[0] < day:   # 结束日早于今天
            heappop(h)            # 已结束：懒删除
        if h:
            heappop(h)            # 参加结束最早的那场
            ans += 1
        day += 1                  # 一天只能参加一场
    return ans
```

**复杂度。** 时间 `O(n log n)`，空间 `O(n)`。

**易错点。**
- 不丢过期会议：`[[1,1],[1,1]]` 得 `2`，应为 `1`。
- 堆空时不跳转：`[[1,1],[100000,100000]]` 白跑大量空天。
- 选开始最早而非结束最早：`[[2,4],[2,2],[2,3]]` 可能只得 `2`，应为 `3`。

**追问。**
- 会议带权重求总权重最大？：不再是贪心，是带权区间调度，用 DP 加二分。
- 每天可参加 `k` 场？：每天从堆里弹 `k` 次。

**同模式。** LC 253 会议室 II、LC 435 无重叠区间、LC 630 课程表 III、LC 1235 规划兼职工作
