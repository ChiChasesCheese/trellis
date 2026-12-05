---
id: lct-learn-data-structures-our-hashing
node: data-structures.our-hashing
type: qa
step: 1
---
## Q
**常用数据结构 › 哈希表计数、查重与映射**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你拿到一份访问日志，要回答三个问题：每个 IP 出现了几次，某个用户今天来没来过，每个用户 ID 对应哪个会话。
- 做法：三个问题对应哈希表的三种用法：数次数用计数，问在不在用集合，问对应关系用字典，难点是把「相同」设计成一个键。
- LC 242：计数，比较两个字符串每个字母的次数是否相同。
- LC 217：集合，问有没有重复。
- LC 128：把数全放进集合，只从没有左邻居的数开始往右数。
- LC 36：字典，数独把行、列、宫的编号当键。
- LC 205：同构字符串，两个方向各记一张表。

**一句话。** 哈希表题只有三种用法，先判断是哪种再动手：
- 计数（`Counter`，键是元素、值是次数）
- 查重 / 成员（`set`，`O(1)` 判断在不在）
- 映射（`dict`，难点是把“相同”设计成一个键，或双向各记一张表）

**一眼认出。**
- 问「出现几次」「有没有重复」「在不在」「谁对应谁」
- 要求 `O(n)`，不允许排序之后再比
- 键要自己设计（行、列、宫，或排序后的单词）
- 两个序列要保持一一对应
- 看着像但不是：要求按某个顺序输出、或找最大最小值，要排序或堆

**例子。** 三种用法各一个键的设计：

| 用法 | 键 | 值 | 题 |
|---|---|---|---|
| 计数 | 字符 | 出现次数 | LC 242、LC 383 |
| 查重 / 成员 | 数字本身 | 无 | LC 217、LC 128 |
| 映射 | 行 / 列 / 宫的编号 | 已出现数字的集合 | LC 36 |
| 双向映射 | 两个方向各一张表 | 对方的字符 | LC 205、LC 290 |

LC 128，`nums = [100,4,200,1,3,2]`：

- 放进集合；`100` 的 `99` 不在，是起点，往右数 1 个。
- `1` 的 `0` 不在，是起点，`2`、`3`、`4` 都在，数到 4 个。
- `4`、`3`、`2` 的左邻居在集合里，不是起点，直接跳过；答案 4。

```python
def is_anagram(s, t):              # LC 242
    if len(s) != len(t):     # 也是“无负数 => 全为 0”的前提
        return False
    count = Counter(s)
    for ch in t:
        count[ch] -= 1
        if count[ch] < 0:    # t 里的 ch 比 s 多
            return False
    return True

def longest_consecutive(nums):     # LC 128
    seen = set(nums)
    best = 0
    for x in seen:
        if x - 1 in seen:    # 不是起点，让起点去数
            continue
        end = x + 1
        while end in seen:
            end += 1
        best = max(best, end - x)
    return best

def is_valid_sudoku(board):        # LC 36
    rows = [set() for _ in range(9)]
    cols = [set() for _ in range(9)]
    boxes = [set() for _ in range(9)]
    for r in range(9):
        for c in range(9):
            ch = board[r][c]
            if ch == ".":
                continue
            b = r // 3 * 3 + c // 3     # 宫编号 0..8
            if ch in rows[r] or ch in cols[c] \
                    or ch in boxes[b]:
                return False
            rows[r].add(ch)
            cols[c].add(ch)
            boxes[b].add(ch)
    return True

def is_isomorphic(s, t):           # LC 205
    s2t, t2s = {}, {}
    for a, b in zip(s, t):
        # setdefault：首次登记，之后返回旧值，不同即冲突
        if (s2t.setdefault(a, b) != b
                or t2s.setdefault(b, a) != a):
            return False
    return True
```

**要点。**
- **先问“要比的是什么”：** 比次数用计数，比有没有用集合，比对应关系用字典；选对结构，代码基本只剩一个循环。
- **起点才开始数：** LC 128 里只有 `x - 1` 不在集合的数才往右数，每个数最多被数一次，总时间 `O(n)`；对每个数都往右数会退化成 `O(n²)`。
- **键设计：** 数独里“同一行、同一列、同一宫”各是一类，把类的编号当下标，每类一个集合，宫编号用 `r // 3 * 3 + c // 3`。
- **一一对应要双向：** 单向表只保证“同一个字符映射到同一处”，不保证“不同字符映射到不同处”，两个方向都查才是双射。

**易错点。**
- **字母异位词不比长度：** `s = "a"`，`t = "ab"` 时，扫完 `t` 没有负数就会误判为真；长度不同直接返回假。
- **单向映射：** `s = "ab"`，`t = "aa"`，只记 `s → t` 得“同构”，实际 `a`、`b` 都映射到 `a`，不合法。
- **数独的空格：** 棋盘里的 `"."` 不是数字，不能进集合，否则第二个 `"."` 会被当成重复。
- **重复数当成断点：** LC 128 用排序做时，`[1,2,2,3]` 里相邻相等的 `2` 不能算断开，答案是 3；用集合天然去重，没有这个坑。

**它在哪儿。**
- **Python `collections.Counter`：** 就是以元素为键、次数为值的 `dict` 子类，`most_common(n)` 在取前 `n` 个时用 `heapq.nlargest`。计数不需要排序，所以一遍扫完，`O(n)`。
- **Redis 集合（`SADD` / `SISMEMBER`）：** 判断一个元素在不在集合里是 `O(1)`（官方命令文档标注的复杂度），集合元素不重复，所以用来做去重和「今天是否来过」。
- **PostgreSQL 的 `HashAggregate` 和 Hash Join：** `GROUP BY` 时把分组键放进哈希表，每行找到自己的组累加，不用先排序；Hash Join 先把一张表按连接键建成哈希表，再让另一张表逐行去查，就是本卡的映射用法。

**对应题目。** LC 242 有效的字母异位词、LC 128 最长连续序列、LC 36 有效的数独、LC 205 同构字符串、LC 387 字符串中的第一个唯一字符、LC 217 存在重复元素、LC 349 两个数组的交集、LC 451 根据字符出现频率排序、LC 383 赎金信、LC 290 单词规律
