---
id: lct-learn-string-3
node: string.3
type: qa
step: 1
---
## Q
**字符串 › Manacher 算法（回文串）**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在做一个文本工具，要在一段字符串里找出最长的一段「正着读倒着读一样」的片段，并高亮出来。
- 做法：可能的起点终点有 `n²` 个，不用挨个检查：枚举每个中心（字符本身或两个字符之间的缝），向两边扩到两边不相等为止，扩到的每一圈都是回文。
- LC 5：取扩出来最长的那段。
- LC 647：数扩出来的所有回文子串个数。

**一句话。** 中心扩展：枚举 `2n - 1` 个中心（`n` 个字符加 `n - 1` 个缝），向两边扩到不相等为止，每扩成一圈就是一个回文子串；
- `O(n²)` 时间、`O(1)` 空间，面试写这个就够
- Manacher 只需知道思路

**一眼认出。**
- 问最长回文子串，或回文子串一共有多少个
- 片段是连续的，「回文」是核心条件
- `n` 在几千以内，`O(n²)` 够用
- 看着像但不是：回文子序列（可以不连续）是区间 DP，不是中心扩展

下图：`"abba"` 从缝 `c = 3` 往外扩，先得 `bb`，再得 `abba`。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 150">
<text x="170" y="16" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">从缝 c = 3 往外扩</text>
<rect x="98" y="40" width="36" height="30" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="116.0" y="60" text-anchor="middle" font-size="13" font-family="sans-serif" fill="currentColor">a</text>
<rect x="134" y="40" width="36" height="30" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="152.0" y="60" text-anchor="middle" font-size="13" font-family="sans-serif" fill="currentColor">b</text>
<rect x="170" y="40" width="36" height="30" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="188.0" y="60" text-anchor="middle" font-size="13" font-family="sans-serif" fill="currentColor">b</text>
<rect x="206" y="40" width="36" height="30" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="224.0" y="60" text-anchor="middle" font-size="13" font-family="sans-serif" fill="currentColor">a</text>
<line x1="162" y1="30" x2="118" y2="30" stroke-width="1.4" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="118,30 124,27 124,33" style="fill:var(--accent,#3b6fd4)"/>
<line x1="178" y1="30" x2="222" y2="30" stroke-width="1.4" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="222,30 216,27 216,33" style="fill:var(--accent,#3b6fd4)"/>
<text x="116.0" y="90" text-anchor="middle" font-size="10" font-family="ui-monospace,Menlo,monospace" style="fill:var(--dim,#6b7280)">0</text>
<text x="134.0" y="90" text-anchor="middle" font-size="10" font-family="ui-monospace,Menlo,monospace" style="fill:var(--dim,#6b7280)">1</text>
<text x="152.0" y="90" text-anchor="middle" font-size="10" font-family="ui-monospace,Menlo,monospace" style="fill:var(--dim,#6b7280)">2</text>
<text x="170.0" y="90" text-anchor="middle" font-size="10" font-family="ui-monospace,Menlo,monospace" style="fill:var(--accent,#3b6fd4)">3</text>
<text x="188.0" y="90" text-anchor="middle" font-size="10" font-family="ui-monospace,Menlo,monospace" style="fill:var(--dim,#6b7280)">4</text>
<text x="206.0" y="90" text-anchor="middle" font-size="10" font-family="ui-monospace,Menlo,monospace" style="fill:var(--dim,#6b7280)">5</text>
<text x="224.0" y="90" text-anchor="middle" font-size="10" font-family="ui-monospace,Menlo,monospace" style="fill:var(--dim,#6b7280)">6</text>
<text x="40" y="90" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">中心 c</text>
<text x="170" y="118" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">偶数 c 是字符（l = r），奇数 c 是缝（r = l + 1）</text>
<text x="170" y="138" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">两边相等就向外扩一圈，每扩成一圈多一个回文：bb、abba</text>
</svg>

```python
def count_substrings(s):            # LC 647
    n, ans = len(s), 0
    for c in range(2 * n - 1):       # 字符和缝，共 2n-1 个中心
        l, r = c // 2, (c + 1) // 2  # 奇回文 l == r，偶回文 r = l + 1
        while l >= 0 and r < n and s[l] == s[r]:
            ans += 1                 # s[l..r] 是回文
            l, r = l - 1, r + 1      # 向外扩一圈
    return ans
```

**要点。**
- 为什么是 `2n - 1` 个中心？：奇数长度回文的中心是字符，偶数长度的是两个字符之间的缝；`l, r = c // 2, (c + 1) // 2` 一个循环两种都覆盖。
- LC 5 怎么改？：扩到不相等时回文是 `s[l + 1:r]`，长度 `r - l - 1`，比当前答案长就更新。
- 要 `O(n)` 呢？：Manacher，`O(n)`：字符间插 `#` 统一奇偶，维护最靠右的回文盒子，盒内的新中心先抄镜像位置的半径再往外扩；面试几乎不要求手写，说出思路即可。

**易错点。**
- 只拿字符当中心：偶数长度的回文全漏，`"abba"` 应得 `6`，会得到 `4`。
- LC 5 扩完取 `s[l:r + 1]`：此时 `s[l]`、`s[r]` 已经不相等，`"cbbd"` 应得 `"bb"`，会得到 `"cbb"`。

**对应题目。** LC 5 最长回文子串、LC 647 回文子串
