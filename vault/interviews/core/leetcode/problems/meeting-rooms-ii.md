---
slug: meeting-rooms-ii
---
## Q
**LC 253 会议室 II**｜Medium

给会议区间 `[start, end]` 数组，求最少需要几间会议室；一场结束的时刻可以立刻开下一场。

## A
**一句话。** 差分：每场会议在 `[start, end)` 内占一间，`diff[start] += 1`、`diff[end] -= 1`，按时刻排序累加，峰值就是最少房间数。

```python
def min_meeting_rooms(intervals):
    diff = defaultdict(int)
    for start, end in intervals:
        diff[start] += 1         # [start, end) 内占一间
        diff[end] -= 1           # end 时刻就腾出，首尾相接不冲突
    return max(accumulate(diff[t] for t in sorted(diff)))   # 按时间累加 = 此刻占用的房间数
```

**复杂度。** 时间 `O(n log n)`（对时刻排序），空间 `O(n)`。

**易错点。**
- 相接的会议被算重叠：`[[1,5],[5,9]]` 应得 `1`，把 `+1` 排在 `-1` 前处理会得 `2`；字典先合并同一时刻的变化量，就不会。
- 没按时刻排序就累加：`[[0,5],[1,3]]` 按插入顺序累加得 `1`，应为 `2`，要 `sorted(diff)`。

**追问。**
- 还要给每场分配房间号？：堆里存 `(结束时间, 房间号)`，另用一个空闲房间号堆。
- 只问一个人能否参加全部会议（LC 252）？：排序后看相邻区间是否重叠。
- 还有别的写法吗？：按开始时间排序，小根堆存各房间的结束时间，`ends[0] <= start` 就复用（弹旧压新），否则新开，`O(n log n)`，不用差分。

**同模式。** LC 252 会议室、LC 2402 会议室 III、LC 435 无重叠区间、LC 1094 拼车
