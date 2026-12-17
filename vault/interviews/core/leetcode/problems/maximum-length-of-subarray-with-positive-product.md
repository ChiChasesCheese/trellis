---
slug: maximum-length-of-subarray-with-positive-product
---
## Q
**LC 1567 乘积为正数的最长子数组长度**｜Medium

整数数组 `nums`，求乘积为正数的最长连续子数组长度。

## A
**一句话。** 只关心符号：`dfs(i)` 返回以 `nums[i - 1]` 结尾、乘积为正 / 为负的最长长度 `(pos, neg)`；遇正数两者各加一（`neg` 为 0 时仍为 0），遇负数两者互换再加一，遇 0 清零。

**图解。** `[0,1,-2,-3,-4]`：到 `-3` 时 `neg` 是 2（`[1,-2]`），乘上负数变成 `pos = 3`。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160">
<text x="48" y="30.6" text-anchor="end" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">nums</text>
<rect x="56" y="12" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="71.0" y="30.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">0</text>
<rect x="86" y="12" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="101.0" y="30.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="116" y="12" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="131.0" y="30.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">-2</text>
<rect x="146" y="12" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="161.0" y="30.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">-3</text>
<rect x="176" y="12" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="191.0" y="30.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">-4</text>
<text x="48" y="64.6" text-anchor="end" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">pos</text>
<rect x="56" y="46" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="71.0" y="64.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">0</text>
<rect x="86" y="46" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="101.0" y="64.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="116" y="46" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="131.0" y="64.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">0</text>
<rect x="146" y="46" width="30" height="30" rx="1" style="fill:var(--accent,#3b6fd4);fill-opacity:0.45" stroke="currentColor" stroke-width="1.2"/>
<text x="161.0" y="64.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">3</text>
<rect x="176" y="46" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="191.0" y="64.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2</text>
<text x="48" y="98.6" text-anchor="end" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">neg</text>
<rect x="56" y="80" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="71.0" y="98.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">0</text>
<rect x="86" y="80" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="101.0" y="98.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">0</text>
<rect x="116" y="80" width="30" height="30" rx="1" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke="currentColor" stroke-width="1.2"/>
<text x="131.0" y="98.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2</text>
<rect x="146" y="80" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="161.0" y="98.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="176" y="80" width="30" height="30" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="191.0" y="98.6" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">4</text>
<text x="16" y="124" text-anchor="start" font-size="11" font-family="sans-serif" fill="currentColor">遇负数：pos、neg 互换再加一</text>
<text x="16" y="142" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">neg 2（[1,-2]）乘 -3 变成 pos 3</text>
</svg>

**① 记忆化搜索。**

```python
def get_max_len(nums):
    @cache
    def dfs(i):                  # 以 nums[i-1] 结尾，积为 (正, 负) 的最长长度
        if i == 0:
            return 0, 0
        pos, neg = dfs(i - 1)
        x = nums[i - 1]
        if x > 0:
            return pos + 1, (neg + 1 if neg else 0)
        if x < 0:                # 负数让正负互换；neg 为 0 接不上
            return (neg + 1 if neg else 0), pos + 1
        return 0, 0              # 0 把子数组切断
    return max(dfs(i)[0] for i in range(len(nums) + 1))
```

**② 递推。** `dfs(i)` 换成 `pos[i]`、`neg[i]`，出口变成 `pos[0] = neg[0] = 0`，`i` 从小到大填。

```python
def get_max_len(nums):
    n = len(nums)
    pos = [0] * (n + 1)          # 出口 dfs(0) = (0, 0)
    neg = [0] * (n + 1)
    for i, x in enumerate(nums, 1):
        if x > 0:
            pos[i] = pos[i - 1] + 1
            neg[i] = neg[i - 1] + 1 if neg[i - 1] else 0
        elif x < 0:
            pos[i] = neg[i - 1] + 1 if neg[i - 1] else 0
            neg[i] = pos[i - 1] + 1
        # x == 0：两者都留 0
    return max(pos)
```

**③ 空间优化。** 每格只读前一格，四个数组压成两个变量，同时更新。

```python
def get_max_len(nums):
    pos = neg = ans = 0        # 以当前数结尾，积为正 / 负
    for x in nums:
        if x > 0:
            pos, neg = pos + 1, (neg + 1 if neg else 0)
        elif x < 0:
            pos, neg = (neg + 1 if neg else 0), pos + 1
        else:
            pos = neg = 0      # 0 把子数组切断
        ans = max(ans, pos)
    return ans
```

**复杂度。** 时间 `O(n)`；空间 ① ② `O(n)`，③ `O(1)`。

**易错点。**
- `neg` 为 0 时也加一：没有以前一个数结尾的负积子数组，正数后面仍然没有；`[-1,2]` 得 `2`，应为 `1`。
- ③ 先更新 `pos` 再用新 `pos` 算 `neg`：两者要同时更新；`[-1,-1,-1]` 得 `4`，应为 `2`。

**追问。**
- 不用 DP？：按 0 切段，每段负数个数为偶数则整段可取，否则去掉第一个负数之前或最后一个负数之后的部分取较长者。
- 求最大乘积？：同样记以当前数结尾的最大积和最小积，就是 LC 152。

**同模式。** LC 152 乘积最大子数组、LC 53 最大子数组和
