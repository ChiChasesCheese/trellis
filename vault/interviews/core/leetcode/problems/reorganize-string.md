---
slug: reorganize-string
---
## Q
**LC 767 重构字符串**｜Medium

重排字符串 `s` 的字符，使相邻字符都不同，返回任意一种；做不到返回 `""`。

## A
**一句话。** LC 358 的 `k = 2` 特例：最大堆每次取剩余次数最多的字符，放过的字符进等待队列挡 `2` 个位置再回堆，堆空即无解。

```python
def reorganize_string(s):         # 即 LC 358 的 k = 2
    h = [(-c, ch) for ch, c in Counter(s).items()]
    heapify(h)                    # 最大堆：次数多的在堆顶
    wait, res = deque(), []       # wait：(解冻位置, 负次数, 字符)
    for i in range(len(s)):
        while wait and wait[0][0] <= i:  # 冷却完毕，回到堆
            _, c, ch = wait.popleft()
            heappush(h, (c, ch))
        if not h:                 # 没有可放的字符：无解
            return ""
        c, ch = heappop(h)
        res.append(ch)
        if c + 1 < 0:             # c 是负次数，c + 1 < 0 说明还有剩余：冷却 2 个位置
            wait.append((i + 2, c + 1, ch))
    return "".join(res)
```

**复杂度。** 时间 `O(n log k)`（`k<=26`），空间 `O(n)`。

**易错点。**
- 解冻位置写成 `i + 1`：`"aab"` 得 `"aab"`，应为 `"aba"`。
- 堆空时直接 `heappop`：`"aaab"` 无解，应返回 `""`，直接弹会抛 `IndexError`。

**追问。**
- 只问可不可行？：`max(Counter(s).values()) <= (n+1)//2`。
- 还有别的写法吗？：只留一个暂存元组，隔一步放回堆，是 `k = 2` 的特化，换成别的 `k` 就要队列。

**同模式。** LC 358 K 距离间隔重排字符串、LC 621 任务调度器、LC 1054 距离相等的条形码、LC 1405 最长快乐字符串
