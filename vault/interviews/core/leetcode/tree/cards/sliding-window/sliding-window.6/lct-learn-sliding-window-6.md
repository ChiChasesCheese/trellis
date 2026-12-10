---
id: lct-learn-sliding-window-6
node: sliding-window.6
type: qa
step: 1
---
## Q
**滑动窗口与双指针 › 分组循环**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在给日志做压缩，要把 `aaabbbcc` 存成 `a3b3c2`。
- 做法：外层循环每轮处理一段相同的字符，里层循环把这一段走到尽头，停在下一段的第一个字符上，外层下一轮就从这里接着开始，不重不漏。
- LC 228：汇总区间，一组是连续的整数。
- LC 485：一组是连续的 1，取最长。
- LC 845：一组是一座山，里层先走上坡再走下坡。

**一句话。** 数组被切成若干极大的组，每组逻辑相同：外层循环管组前准备和组后统计，内层循环把这一组走到尽头，下标 `i` 只增不减，每个元素恰好走一次。

**一眼认出。**
- 要处理「极大的连续一段」：连续相同、连续递增、连续的 `1`
- 每段的逻辑相同
- 问每段的统计（最长、个数、能拼出多少）
- 相邻两段之间有关系
- 每个元素恰好走一遍
- 看着像但不是：不要求连续的「最长递增子序列」是 DP

下图：LC 228，外层循环每轮处理一组，内层把这一组走到头。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 150">
<rect x="30" y="46" width="46" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="53.0" y="64.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">0</text>
<rect x="76" y="46" width="46" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="99.0" y="64.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="122" y="46" width="46" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="145.0" y="64.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2</text>
<rect x="168" y="46" width="46" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="191.0" y="64.0" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">4</text>
<rect x="214" y="46" width="46" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="237.0" y="64.0" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">5</text>
<rect x="260" y="46" width="46" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="283.0" y="64.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">7</text>
<line x1="30" y1="80" x2="30" y2="86" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="168" y1="80" x2="168" y2="86" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="30" y1="80" x2="168" y2="80" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<text x="99.0" y="96" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">组 1</text>
<line x1="168" y1="80" x2="168" y2="86" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="260" y1="80" x2="260" y2="86" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="168" y1="80" x2="260" y2="80" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<text x="214.0" y="96" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">组 2</text>
<line x1="260" y1="80" x2="260" y2="86" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="306" y1="80" x2="306" y2="86" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="260" y1="80" x2="306" y2="80" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<text x="283.0" y="96" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">组 3</text>
<line x1="191.0" y1="30" x2="191.0" y2="44" stroke-width="1.2" stroke="currentColor"/>
<polygon points="191.0,44.0 188.0,37.7 194.0,37.7" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<text x="191.0" y="26" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">start</text>
<line x1="283.0" y1="30" x2="283.0" y2="44" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="283.0,44.0 280.0,37.7 286.0,37.7" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="283.0" y="26" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">i 停在下一组开头</text>
<text x="170" y="122" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">外层：记 start，组后统计 "4-&gt;5"</text>
<text x="170" y="140" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">内层：i 走到组的尽头；i 只增不减</text>
</svg>

```python
def summary_ranges(nums):           # LC 228：连续整数为一组
    ans, i, n = [], 0, len(nums)
    while i < n:
        start = i                   # 组前：记起点
        i += 1                      # 组里至少一个，保证前进
        while i < n and nums[i] == nums[i - 1] + 1:
            i += 1                  # 走到这一组的尽头
        a, b = nums[start], nums[i - 1]     # 组后：统计
        ans.append(str(a) if a == b else f"{a}->{b}")
    return ans

def count_binary_substrings(s):    # LC 696：连续相同字符为一组
    ans = prev = i = 0              # prev：上一组的长度
    n = len(s)
    while i < n:
        start = i
        while i < n and s[i] == s[start]:
            i += 1                  # 走到这一组的尽头
        ans += min(prev, i - start) # 相邻两组能拼出 min 个
        prev = i - start
    return ans
```

**要点。**
- 为什么对？：内层循环停在下一组的起点，外层下一轮直接从 `i` 开始，所以不重不漏、不用 `i += 1`。
- LC 845 数组中的最长山脉怎么改？：一座山是上坡循环加下坡循环；`i` 停在山脚，山脚可以是下一座山的起点；平地一步没走时要手动 `i += 1`。
- LC 413 等差数列划分怎么改？：在相邻差数组上分组，公差相同的 `m` 个差给 `m(m-1)/2` 个切片。
- LC 68 文本左右对齐、LC 2414、LC 3948、LC 485、LC 849 怎么改？：68 一行是一组，往里放词直到超宽，组后排版；2414 是相邻字符差 1 的极大段取最长；3948 一组是凑齐当前 MEX 的最短前缀；485、849 的组是连续相同的值，485 只统计 `1` 的组取最长，849 只统计 `0` 的组，靠墙取组长、夹在中间取 `(组长 + 1) // 2`。

**易错点。**
- 比较相邻元素却没先 `i += 1`：`nums = [0,2]` 时 `nums[0] == nums[-1] + 1` 为假，内层不动，外层死循环。
- 最后一组漏统计：`nums = [0,1,2,4,5,7]` 应得 `["0->2","4->5","7"]`。
- 696 组后忘了更新 `prev`：`s = "00110011"` 应得 `6`，`s = "10101"` 应得 `4`。

**它在哪儿。**
- **Python `itertools.groupby`：** 输入里键连续相同的元素成一组，键一变就开新组；文档特别说明不相邻的相同键不会合并，所以通常先排序。这就是本卡的「极大连续段」：外层取下一组，内层吃到键变为止。
- **Unix `uniq -c`：** 只合并相邻的重复行，所以常配合 `sort` 使用；`-c` 在每行前输出它重复的次数，就是每一段的「组后统计」。

**对应题目。** LC 228 汇总区间、LC 696 计数二进制子串、LC 68 文本左右对齐、LC 485 最大连续 1 的个数、LC 849 到最近的人的最大距离、LC 845 数组中的最长山脉、LC 3948 字典序最大的 MEX 数组（Lexicographically Maximum MEX Array）、LC 413 等差数列划分、LC 2414 最长的字母序连续子字符串的长度
