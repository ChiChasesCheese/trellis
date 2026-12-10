---
id: lct-learn-data-structures-5-2
node: data-structures.5.2
type: qa
step: 1
---
## Q
**常用数据结构 › 堆（优先队列） › 进阶**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你有一份会议日程，每场有开始日和结束日，一天只能参加一场，今天能参加的好几场里该去哪一场。
- 做法：按开始日排序，每天把已开始的会议的结束日压进最小堆，参加堆顶那场（结束最早的），已经结束的等浮到堆顶再丢掉。
- LC 1353：就是这个日程。
- LC 2402：会议室 III，空闲房间一个堆、占用中的房间按结束时间另一个堆。
- LC 502：IPO，资本够得上的项目把利润压进最大堆，每次取最大的。

**一句话。** 进阶堆题是「排序 + 扫描 + 堆 + 一个贪心理由」：按某个键排序，扫到哪就把「已有资格」的元素压进堆，从堆顶取最优，过期的等浮到堆顶再丢（懒删除）。

**一眼认出。**
- 每个时刻只能做一件事，每件事有开始和结束（或「可用时间」和「截止时间」）
- 问「最多能做几件」
- 或「从两个维度里挑 `k` 个，最大化一个乘积或和」
- 或「从 `k` 条有序来源里一直取当前最小」
- 条件只在某个键排序之后才变简单

下图：排序 + 扫描 + 堆 + 懒删除的循环（以 LC 1353 为模板）；堆顶永远是已开始会议里结束最早的。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 275">
<rect x="106.0" y="7.5" width="88" height="25" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="150" y="24.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">按开始日排序</text>
<polygon points="124.0,65.0 133.0,52.5 167.0,52.5 176.0,65.0 167.0,77.5 133.0,77.5" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="150" y="69.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">堆空？</text>
<rect x="236.0" y="45.0" width="88" height="40" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="280" y="61.5" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">day 跳到</text>
<text x="280" y="76.5" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">下一场开始日</text>
<rect x="63.6" y="102.5" width="172.7" height="25" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="150" y="119.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">开始日 ≤ day 的结束日入堆</text>
<rect x="57.6" y="147.5" width="184.7" height="25" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="150" y="164.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">弹掉堆顶 &lt; day 的（懒删除）</text>
<rect x="66.2" y="192.5" width="167.7" height="25" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="150" y="209.0" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">堆非空：弹堆顶，ans += 1</text>
<rect x="114.2" y="237.5" width="71.7" height="25" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="150" y="254.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">day += 1</text>
<path d="M 150.0 32.5 L 150.0 52.5" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="150.0,52.5 147.0,46.2 153.0,46.2" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<path d="M 176.0 65.0 L 236.0 65.0" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="236.0,65.0 229.7,68.0 229.7,62.0" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<text x="210" y="60" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">是</text>
<path d="M 150.0 77.5 L 150.0 102.5" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="150.0,102.5 147.0,96.2 153.0,96.2" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<text x="158.0" y="94.0" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">否</text>
<path d="M 280.0 85.0 L 280.0 115.0 L 236.4 115.0" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="236.4,115.0 242.7,112.0 242.7,118.0" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<path d="M 150.0 127.5 L 150.0 147.5" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="150.0,147.5 147.0,141.2 153.0,141.2" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<path d="M 150.0 172.5 L 150.0 192.5" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="150.0,192.5 147.0,186.2 153.0,186.2" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<path d="M 150.0 217.5 L 150.0 237.5" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="150.0,237.5 147.0,231.2 153.0,231.2" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<path d="M 114.2 250.0 L 20.0 250.0 L 20.0 65.0 L 124.0 65.0" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="124.0,65.0 117.7,68.0 117.7,62.0" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
</svg>

```python
def max_events(events):              # LC 1353
    events.sort()                    # 按开始日排序
    h, i, day, ans = [], 0, 0, 0     # h：已开始会议的结束日
    while i < len(events) or h:      # 还有没入堆的会议，或堆里还有会
        if not h:
            day = events[i][0]       # 堆空：跳到下一场开始那天
        while i < len(events) and events[i][0] <= day:
            heappush(h, events[i][1])    # 今天可参加的入堆
            i += 1
        while h and h[0] < day:      # 结束日早于今天
            heappop(h)               # 已结束：懒删除
        if h:
            heappop(h)               # 参加结束最早的那场
            ans += 1
        day += 1                     # 一天只能参加一场
    return ans
```

**要点。**
- 为什么对？：交换论证，名额给结束更晚的会议，换成结束更早的不会更差，所以每天参加「结束最早且未过期」的；排序加指针让每场只入堆一次，懒删除让它最多出堆一次，`O(n log n)`。
- 枚举 + 保留前 `k`（LC 1383、LC 857）怎么做？：按维度 A 排序，依次枚举「当前瓶颈」，把维度 B 压入最多 `k` 个的堆，超员弹掉最差的，每步用堆内总和更新答案；1383 按效率降序、小根堆存速度；857 按工资质量比升序、大根堆存质量，堆满 `k` 人才算成本。
- 扩展型（LC 23、LC 407、LC 632）怎么做？：堆里放 `(代价, 位置)`，弹出最小的再沿后继扩展，弹出时代价已定；23 放各链表队头；407 从外圈开始，水位 `max(w, 格高)`，低于水位的格子存水；632 放每个列表的当前元素并记下已见最大值 `hi`，堆顶是区间左端，弹出后换成同列表下一个，某个列表用完就停。
- LC 502、LC 2402 怎么改？：502 项目按资本排序，资本够的利润入大根堆，取 `k` 次最大；2402 空闲房间堆加占用房间堆 `(结束时间, 房间号)`，没空房就延后到最早结束的房间。

**易错点。**
- LC 1353 不丢过期会议：`[[1,1],[1,1]]` 应得 `1`，漏掉 `h[0] < day` 会得 `2`。
- LC 1383 直接取速度最大的 `k` 个：`speed = [2,10,3,1,5,8]`、`eff = [5,4,3,9,7,2]`、`k = 2` 应得 `60`，不是 `36`；要枚举最低效率，且最后才取模。
- LC 407 入堆的键写成格子高度而不是水位 `max(w, 高度)`：`[[5,5,5,5],[5,1,2,5],[5,5,5,5]]` 应得 `7`，写成格高会得 `4`。

**它在哪儿。**
- **Python asyncio 事件循环：** `call_later` 的定时器放在 `heapq` 里，堆顶是最先到期的；`handle.cancel()` 只打一个取消标记，等它浮到堆顶才丢掉，只有取消的太多（超过 100 个且占一半以上）才整体重建一次堆。与本卡的懒删除同一做法，因为从堆中间删一个元素要 `O(n)`。
- **CPython `heapq.merge` 与 RocksDB 的 MergingIterator：** k 个有序序列（迭代器、SSTable 的迭代器）各出一个头放进最小堆，取出堆顶后用它那个序列的下一个元素替换（`heapreplace`），每个元素一次 `O(log k)` 的堆调整。「堆里放每条来源的当前位置」就是本卡扩展型的做法。
- **实时调度的 EDF（最早截止期优先，Linux `SCHED_DEADLINE` 以它为基础）：** 每一刻在已经到达的任务里挑绝对截止期最早的去跑，与「每天参加已开始会议里结束最早的」同一个贪心；理由也相同：让截止期更晚的任务让位，不会比让更早的任务让位更差。

**对应题目。** LC 1353 最多可以参加的会议数目、LC 23 合并 K 个升序链表、LC 407 接雨水 II、LC 2402 会议室 III、LC 632 最小区间、LC 502 IPO（IPO）、LC 1383 最大的团队表现值、LC 857 雇佣 K 名工人的最低成本、LC 1851 包含每个查询的最小区间
