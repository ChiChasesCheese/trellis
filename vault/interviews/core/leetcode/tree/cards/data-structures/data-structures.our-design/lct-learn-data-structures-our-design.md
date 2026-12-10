---
id: lct-learn-data-structures-our-design
node: data-structures.our-design
type: qa
step: 1
---
## Q
**常用数据结构 › 设计类：哈希表与计数增量维护**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在写一个井字棋（`n x n`）的服务端，每落一子都要立刻判输赢，每次扫整个棋盘要 `O(n^2)`。
- 做法：每行、每列、两条对角线各存一个带符号的计数（玩家 1 加 1，玩家 2 减 1），一步落子只改受影响的几个数，绝对值到 `n` 就是这条线被一个人占满。
- LC 348：就是这个井字棋。
- LC 2672：每次染色只有左右两对邻居会变，减去旧贡献再加上新贡献。
- LC 359：日志限流，只记每条消息最早可再打印的时间，查询时现比。

**一句话。** 设计类题不重算：每个操作只改字典或计数器里受影响的几项，查询直接读：
- 改的是哪几项：过期时刻、行列计数、相邻对
- 做到 `O(1)` 或只与受影响的项数有关（增量维护，incremental update）
- 哈希映射本身则是自己实现这张表（LC 706）

**一眼认出。**
- 题目是一个类，要实现几个方法并被反复调用
- 要求每个操作 `O(1)` 或接近
- 要的是计数、对数、最近时间这类统计量，而一次更新只影响其中几项
- 「过去 `t` 秒内」「冷却」这类时间条件。看着像但不同：查询要范围或排序（第 `k` 大、区间和）时，要换堆、树或前缀和

**例子。** LC 2672：数组 `[2, 2, 0, 1]` 当前有 1 对相邻同色，把下标 1 改成 `1`。

- 只有下标 1 的左右两对会变，其余不用看。
- 先减旧贡献：旧色 `2` 与左邻 `2` 相同，减 1，对数变 `0`。
- 再加新贡献：新色 `1` 与左邻 `2`、右邻 `0` 都不同，加 0，对数仍是 `0`。
- 再把下标 2 染成 `1`：旧色未染不用减；新色 `1` 与左右邻 `1`、`1` 都相同，加 2，对数是 `2`。

```python
class MyHashMap:                   # LC 706
    SIZE = 1009                    # 质数个桶，分布更均匀

    def __init__(self):
        self.buckets = [[] for _ in range(self.SIZE)]

    def _bucket(self, key):
        return self.buckets[key % self.SIZE]

    def put(self, key, value):
        bucket = self._bucket(key)
        for pair in bucket:
            if pair[0] == key:     # 已存在：原地更新
                pair[1] = value
                return
        bucket.append([key, value])

    def get(self, key):
        for k, v in self._bucket(key):
            if k == key:
                return v
        return -1

    def remove(self, key):
        bucket = self._bucket(key)
        for i, (k, _) in enumerate(bucket):
            if k == key:
                bucket[i] = bucket[-1]   # 换到末尾再弹，O(1)
                bucket.pop()
                return

class Logger:                      # LC 359
    def __init__(self):
        self.next_ok = {}          # 消息 -> 最早可再打印时间

    def shouldPrintMessage(self, timestamp, message):
        if self.next_ok.get(message, 0) > timestamp:
            return False           # 仍在冷却，不刷新
        self.next_ok[message] = timestamp + 10
        return True

class TicTacToe:                   # LC 348
    def __init__(self, n):
        self.n = n
        self.rows = [0] * n        # 玩家 1 加 1，玩家 2 减 1
        self.cols = [0] * n
        self.diag = self.anti = 0

    def move(self, row, col, player):
        d = 1 if player == 1 else -1
        self.rows[row] += d
        self.cols[col] += d
        if row == col:
            self.diag += d
        if row + col == self.n - 1:    # 反对角线
            self.anti += d
        lines = (self.rows[row], self.cols[col],
                 self.diag, self.anti)
        return player if self.n in map(abs, lines) else 0   # 某线 n 格全是同一人：和的绝对值 = n

def color_the_array(n, queries):   # LC 2672
    colors = [0] * n
    same = 0

    def pairs(i, c):               # i 与左右邻居同色 c 的对数
        return ((i > 0 and colors[i - 1] == c)
                + (i < n - 1 and colors[i + 1] == c))

    ans = []
    for i, color in queries:
        if colors[i]:              # 未染色没有旧贡献
            same -= pairs(i, colors[i])
        colors[i] = color
        same += pairs(i, color)
        ans.append(same)
    return ans
```

**要点。**
- **增量维护的写法：** 先找出这次操作影响哪几项，减掉它们的旧贡献，改状态，再加上新贡献；LC 348 里每行每列每条对角线各存一个带符号计数，绝对值到 `n` 就是整条线同色。
- **链地址法（separate chaining）：** 键哈希到桶，同桶的键串成一个列表；冲突只拖慢自己那一桶。开放寻址（open addressing）则把所有键放在一个数组里，冲突时往后探测空位，删除要打墓碑标记，否则会截断别的键的探测链。
- **何时扩容：** 负载因子（元素数除以桶数）超过阈值（常用 0.75）就把桶数翻倍，并把每个键重新取模放进新桶，这样每个桶平均长度保持常数，操作均摊 `O(1)`；上面的代码桶数固定，每个操作是 `O(1 + n/桶数)`。
- **过期用时间戳而不是定时器：** LC 359、LC 1797 只存「最早允许时刻」或「过期时刻」，查询时现比，不必真的清理。

**易错点。**
- **LC 706 `put` 只追加：** `put(2,2)`、`put(2,1)` 后 `get(2)` 得 `2`，应为 `1`，已有键要原地更新；桶数组写成 `[[]] * SIZE` 则所有桶是同一个列表。
- **LC 359 被拒时也刷新冷却：** `(1,"foo")` 后 `(10,"foo")` 被拒，若把冷却推到 `20`，`(11,"foo")` 会错成 `false`。
- **LC 348 两个玩家都加 1：** 混合的一行也会数到 `n`，要用相反符号；奇数 `n` 的中心格同时在两条对角线上，不能写成 `elif`。
- **LC 2672 忘了减旧贡献：** 重新染色时只加不减，同一对会被重复计数。

**它在哪儿。**
- **Redis 键过期：** 每个键只存一个绝对过期时刻，不为它设定时器；访问到一个键时先比较当前时间，已过期就当场删除，另有后台定期抽样清理。与卡里「存最早允许时刻，查询时现比」同一做法。

**对应题目。** LC 706 设计哈希映射、LC 705 设计哈希集合、LC 348 设计井字棋、LC 2672 有相同颜色的相邻元素数目、LC 2694 事件发射器、LC 359 日志速率限制器、LC 2043 简易银行系统、LC 1797 设计一个验证系统、LC 2013 检测正方形、LC 447 回旋镖的数量、LC 635 设计日志存储系统、LC 1396 设计地铁系统、LC 2241 设计一个 ATM 机器、LC 2627 函数防抖、LC 2636 Promise 对象池、LC 2695 包装数组
