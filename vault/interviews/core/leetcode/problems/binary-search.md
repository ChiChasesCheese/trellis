---
slug: binary-search
---
## Q
**LC 704 二分查找**｜Easy

升序数组 `nums`（元素互不相同）中查找 `target`，返回下标，不存在返回 `-1`。

## A
**一句话。** 套 `lower_bound`：开区间 `(left, right)` 红蓝染色，红 `< target`、蓝 `>= target`，停在第一个蓝，最后检查它是否等于 `target`。

**图解。** 每一步把未染色的区间砍掉一半，最后停在第一个 `>= target` 的位置（`left`、`right` 是开区间的两端，`-1` 和 `n` 是哨兵）。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 156">
<text x="34" y="16" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">0</text>
<text x="62" y="16" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">1</text>
<text x="90" y="16" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">2</text>
<text x="118" y="16" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">3</text>
<text x="146" y="16" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">4</text>
<text x="174" y="16" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">5</text>
<rect x="20" y="22" width="28" height="24" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="34.0" y="38.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">-1</text>
<rect x="48" y="22" width="28" height="24" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="62.0" y="38.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">0</text>
<rect x="76" y="22" width="28" height="24" rx="2" style="fill:var(--accent,#3b6fd4);fill-opacity:0.32" stroke="currentColor" stroke-width="1.2"/>
<text x="90.0" y="38.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">3</text>
<rect x="104" y="22" width="28" height="24" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="118.0" y="38.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">5</text>
<rect x="132" y="22" width="28" height="24" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="146.0" y="38.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">9</text>
<rect x="160" y="22" width="28" height="24" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="174.0" y="38.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">12</text>
<text x="198" y="38" text-anchor="start" font-size="11" font-family="sans-serif" fill="currentColor">3 &lt; 9：left = 2</text>
<rect x="20" y="54" width="28" height="24" rx="2" style="fill:var(--dim,#6b7280);fill-opacity:0.16" stroke="currentColor" stroke-width="1.2"/>
<text x="34.0" y="70.32" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">-1</text>
<rect x="48" y="54" width="28" height="24" rx="2" style="fill:var(--dim,#6b7280);fill-opacity:0.16" stroke="currentColor" stroke-width="1.2"/>
<text x="62.0" y="70.32" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">0</text>
<rect x="76" y="54" width="28" height="24" rx="2" style="fill:var(--dim,#6b7280);fill-opacity:0.16" stroke="currentColor" stroke-width="1.2"/>
<text x="90.0" y="70.32" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">3</text>
<rect x="104" y="54" width="28" height="24" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="118.0" y="70.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">5</text>
<rect x="132" y="54" width="28" height="24" rx="2" style="fill:var(--accent,#3b6fd4);fill-opacity:0.32" stroke="currentColor" stroke-width="1.2"/>
<text x="146.0" y="70.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">9</text>
<rect x="160" y="54" width="28" height="24" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="174.0" y="70.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">12</text>
<text x="198" y="70" text-anchor="start" font-size="11" font-family="sans-serif" fill="currentColor">9 ≥ 9：right = 4</text>
<rect x="20" y="86" width="28" height="24" rx="2" style="fill:var(--dim,#6b7280);fill-opacity:0.16" stroke="currentColor" stroke-width="1.2"/>
<text x="34.0" y="102.32" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">-1</text>
<rect x="48" y="86" width="28" height="24" rx="2" style="fill:var(--dim,#6b7280);fill-opacity:0.16" stroke="currentColor" stroke-width="1.2"/>
<text x="62.0" y="102.32" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">0</text>
<rect x="76" y="86" width="28" height="24" rx="2" style="fill:var(--dim,#6b7280);fill-opacity:0.16" stroke="currentColor" stroke-width="1.2"/>
<text x="90.0" y="102.32" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">3</text>
<rect x="104" y="86" width="28" height="24" rx="2" style="fill:var(--accent,#3b6fd4);fill-opacity:0.32" stroke="currentColor" stroke-width="1.2"/>
<text x="118.0" y="102.32" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">5</text>
<rect x="132" y="86" width="28" height="24" rx="2" style="fill:var(--dim,#6b7280);fill-opacity:0.16" stroke="currentColor" stroke-width="1.2"/>
<text x="146.0" y="102.32" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">9</text>
<rect x="160" y="86" width="28" height="24" rx="2" style="fill:var(--dim,#6b7280);fill-opacity:0.16" stroke="currentColor" stroke-width="1.2"/>
<text x="174.0" y="102.32" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">12</text>
<text x="198" y="102" text-anchor="start" font-size="11" font-family="sans-serif" fill="currentColor">5 &lt; 9：left = 3</text>
<text x="20" y="130" text-anchor="start" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">left + 1 = right = 4，nums[4] = 9 → 找到</text>
<text x="20" y="150" text-anchor="start" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">灰：已排除　深色：mid</text>
</svg>

```python
def search(nums, target):
    # 开区间 (left, right)：左红右蓝，红 < target，蓝 >= target
    left, right = -1, len(nums)  # 两端是哨兵，从不访问
    while left + 1 < right:      # 区间内还有未染色的数
        mid = (left + right) // 2
        if nums[mid] >= target:
            right = mid          # mid 是蓝
        else:
            left = mid           # mid 是红
    # right 是第一个蓝，还要验证它真的等于 target
    if right == len(nums) or nums[right] != target:
        return -1
    return right
```

**复杂度。** 时间 `O(log n)`，空间 `O(1)`。

**易错点。**
- 忘了验证存在：`[1,3]`、`target=2`，`right = 1`，`nums[1] = 3`，应返回 `-1`，漏验会返回 `1`。
- 不检查 `right == len(nums)`：`[1,3]`、`target=4`，`right = 2`，`nums[2]` 越界。
- 判断写成 `nums[mid] > target`：变成找第一个 `> target`，`[1,3,5]`、`target=3` 返回 `-1`，应为 `1`。

**追问。**
- 有重复元素，找首个或最后一个位置？：首个是 `bisect_left`，最后一个是 `bisect_right - 1`。
- 答案空间上的二分？：把有序数组换成单调的判定函数，同一模板（LC 875）。
- 还有别的写法吗？：左闭右开 `[lo, hi)`、`while lo < hi`、`lo = mid + 1` / `hi = mid`，同样 `O(log n)`，但加一减一要自己管，不如开区间的不变量省心。

**同模式。** LC 35 搜索插入位置、LC 34 在排序数组中查找元素的第一个和最后一个位置、LC 33 搜索旋转排序数组、LC 74 搜索二维矩阵、LC 875 爱吃香蕉的珂珂
