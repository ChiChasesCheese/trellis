---
slug: zuma-game
---
## Q
**LC 488 祖玛游戏**｜Hard

`board` 是一排彩球（`R Y B G W`），`hand` 是手里的球。每步从手里取一颗球插进 `board` 的任意位置；若产生连续 `≥ 3` 个同色就消掉，消除后拼起来的可能再次消除，直到稳定。清空 `board` 的最少步数，不可能返回 `-1`。

## A
**一句话。** 把局面（场上的球，手里的球）当点、插一颗球当边，BFS 求最少步数，第一次清空场上就是答案；邻居里同色球只试一次、插在同色段左端，去掉等价的重复局面。

```python
def find_min_step(board, hand):
    def clean(s):                # 反复消掉连续 3 个及以上
        i = 0
        while i < len(s):
            j = i
            while j < len(s) and s[j] == s[i]:
                j += 1
            if j - i >= 3:
                return clean(s[:i] + s[j:])
            i = j
        return s
    start = (board, "".join(sorted(hand)))   # 手牌排序：同色相邻，下面才好去重
    seen = {start}               # 状态可哈希：两个字符串
    q = deque([start])
    steps = 0
    while q:
        steps += 1               # 本层的邻居都是 steps 步
        for _ in range(len(q)):
            b, h = q.popleft()
            for k, c in enumerate(h):
                if k and h[k - 1] == c:    # 同色球只试一次
                    continue
                rest = h[:k] + h[k + 1:]
                for i in range(len(b) + 1):
                    if i and b[i - 1] == c:    # 插在同色段左端
                        continue
                    nb = clean(b[:i] + c + b[i:])
                    if not nb:
                        return steps
                    if (nb, rest) not in seen:
                        seen.add((nb, rest))   # 入队即标记
                        q.append((nb, rest))
    return -1
```

**复杂度。** 时间 `O(状态数 × 每状态的插法 × 消除)`，状态是场上串与手里剩余球的组合，`board`、`hand` 都 `≤ 5` 球时很小；空间同状态数。

**易错点。**
- 消除只做一轮：`board = "WWBBWW"`、`hand = "B"` 应得 `1`：插入 `B` 消掉 `BBB` 后两个 `WW` 拼成 `WWWW`，还要接着消；只消一轮会得 `-1`。
- 状态只记场上的球、不记手里的球：同样的场面手里球不同，后续步数不同，`seen` 里要放 `(nb, rest)`。
- 手里的球不排序：`"RB"` 和 `"BR"` 是同一手牌，不排序会重复搜。

**追问。**
- 还有别的写法吗？：DFS 加记忆化，思路相同但要全局取最小；BFS 第一次到达即最优，不用比较。
- 剪枝为什么不会漏解？：球插在同色段的哪一侧结果相同；同色球先后取结果相同，所以这两种重复可以直接跳过。

**同模式。** LC 752 打开转盘锁、LC 127 单词接龙、LC 433 最小基因变化
