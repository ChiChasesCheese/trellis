---
id: lct-learn-binary-search-1-1
node: binary-search.1.1
type: qa
step: 1
---
## Q
**二分算法 › 二分查找 › 基础**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你有一本按用户 ID 排好序的一亿条记录的文件，要在里面查某个 ID，查不到时还要知道新 ID 应该插在哪个位置。
- 做法：读中间一条，看它是不是已经 `>= x`，把范围砍掉一半，最后落在「第一个 `>= x` 的位置」，这一个查询能答所有问题。
- LC 704：查那个位置的值是不是 `x`。
- LC 35：要的就是这个位置，查不到就是该插入的地方。
- LC 34：要两个位置，第一个 `>= x` 和第一个 `>= x + 1` 之前。

**一句话。** 有序数组上的一切查找都化成 `lower_bound(x)` = 第一个 `>= x` 的下标；用“红蓝染色 + 开区间”写，不变量替你管好所有加一减一。

**一眼认出。**
- 数组或序列已经排好序（或「前一段不满足、后一段满足」）
- 问「是否存在」「第一个 `>=` x」「最后一个 `<=` x」「插入位置」「出现次数」
- 要求 `O(log n)`
- 看着像但不是：数组无序但答案有单调性（越大越可行）是「二分答案」，在另一片叶子里

下图：`lower_bound(8)` 结束时的开区间：`left` 停在最后一个红，`right` 停在第一个蓝。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 150">
<rect x="20" y="50" width="37" height="28" rx="3" fill="none" style="stroke:var(--dim,#6b7280)" stroke-width="1.2"/>
<rect x="57" y="50" width="37" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="75.5" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">5</text>
<rect x="94" y="50" width="37" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="112.5" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">7</text>
<rect x="131" y="50" width="37" height="28" rx="3" fill="none" style="stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="149.5" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">7</text>
<rect x="168" y="50" width="37" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="186.5" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">8</text>
<rect x="205" y="50" width="37" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="223.5" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">8</text>
<rect x="242" y="50" width="37" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="260.5" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">10</text>
<rect x="279" y="50" width="37" height="28" rx="3" fill="none" style="stroke:var(--dim,#6b7280)" stroke-width="1.2"/>
<text x="38.5" y="94" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">-1</text>
<text x="75.5" y="94" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">0</text>
<text x="112.5" y="94" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">1</text>
<text x="149.5" y="94" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">2</text>
<text x="186.5" y="94" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">3</text>
<text x="223.5" y="94" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">4</text>
<text x="260.5" y="94" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">5</text>
<text x="297.5" y="94" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">6</text>
<line x1="57" y1="44" x2="57" y2="38" stroke-width="1.2" style="stroke:var(--dim,#6b7280)"/>
<line x1="168" y1="44" x2="168" y2="38" stroke-width="1.2" style="stroke:var(--dim,#6b7280)"/>
<line x1="57" y1="44" x2="168" y2="44" stroke-width="1.2" style="stroke:var(--dim,#6b7280)"/>
<text x="112.5" y="38" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">红：&lt; 8</text>
<line x1="168" y1="44" x2="168" y2="38" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="279" y1="44" x2="279" y2="38" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="168" y1="44" x2="279" y2="44" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<text x="223.5" y="38" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">蓝：≥ 8</text>
<line x1="149.5" y1="116" x2="149.5" y2="102" stroke-width="1.2" stroke="currentColor"/>
<polygon points="149.5,102.0 152.5,108.3 146.5,108.3" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<text x="149.5" y="130" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">left</text>
<line x1="186.5" y1="116" x2="186.5" y2="102" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="186.5,102.0 189.5,108.3 183.5,108.3" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="186.5" y="130" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">right</text>
<text x="38.5" y="66" text-anchor="middle" font-size="9" font-family="sans-serif" style="fill:var(--dim,#6b7280)">哨兵</text>
<text x="297.5" y="66" text-anchor="middle" font-size="9" font-family="sans-serif" style="fill:var(--dim,#6b7280)">哨兵</text>
<text x="230" y="128" text-anchor="start" font-size="11" font-family="sans-serif" fill="currentColor">left + 1 == right 时停</text>
<text x="230" y="144" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">答案 = right = 3</text>
</svg>

```python
def lower_bound(nums, x):
    # 开区间 (left, right)：左红右蓝，红 < x，蓝 >= x
    left, right = -1, len(nums)     # 两端是哨兵，从不访问
    while left + 1 < right:         # 区间内还有未染色的数
        mid = (left + right) // 2
        if nums[mid] >= x:
            right = mid             # mid 是蓝
        else:
            left = mid              # mid 是红
    return right                    # 第一个蓝


def search_range(nums, target):     # LC 34
    i = lower_bound(nums, target)
    if i == len(nums) or nums[i] != target:     # 不存在
        return [-1, -1]
    # 整数数组：第一个 >= target + 1 的前一个，就是最后一个 target
    return [i, lower_bound(nums, target + 1) - 1]
```

**要点。**
- 为什么对？：不变量是 `nums[left] < x <= nums[right]`（哨兵视为红、蓝）；每轮区间缩小，结束时 `left + 1 == right`，`right` 就是第一个蓝。
- 其他查询怎么改？：`> x` 的第一个是 `lb(x+1)`；`< x` 的最后一个是 `lb(x)-1`；`<= x` 的最后一个是 `lb(x+1)-1`；个数是两个 `lb` 之差。
- LC 704、LC 35 怎么改？：704 取 `i = lb(x)` 再验证 `nums[i] == x`；35 答案就是 `lb(x)`，不存在时 `n` 即插到末尾。

**易错点。**
- 忘了验证存在：`nums = [1,3]`、`x = 2`，`lb = 1`，但 `nums[1] = 3`，应返回 `-1`。
- 负下标陷阱：`nums = [5,6]` 找最后一个 `<= 4`，`lb(5) - 1 = -1`，`nums[-1]` 是 `6`，先判 `>= 0`。
- 初始 `right = n - 1`：`nums = [1,2,3]`、`x = 4` 应返回 `3`，会返回 `2`。

**它在哪儿。**
- **Python `bisect`：** `bisect_left` 就是 `lower_bound`，`bisect_right` 返回第一个 `> x` 的下标，`insort` 先用它找位置再插入，所以插入后序列仍有序。一个函数同时回答「在不在」和「该插哪儿」。
- **Java `Arrays.binarySearch`：** 找不到时返回 `-(插入点) - 1`，插入点就是 `lower_bound` 的结果，所以一次二分既回答存在与否，又告诉你该插哪儿；负数编码让一个返回值带两种信息。
- **PostgreSQL B-tree 索引页内查找（`_bt_binsrch`）：** 一个索引页里的键是有序的，页内用二分找第一个不小于搜索键的位置，再决定下降到哪个子页；页内有几百个键，用二分而不是线性扫。
- **`git bisect`：** 把提交按历史排成一列，「好 好 … 坏 坏」正是本卡的红蓝染色，找第一个坏提交就是 `lower_bound`，只是把比较 `nums[mid] >= x` 换成「跑一次测试」；`n` 个提交最多测约 `log2 n` 次。

**对应题目。** LC 704 二分查找、LC 34 在排序数组中查找元素的第一个和最后一个位置、LC 35 搜索插入位置
