---
id: lct-learn-dp-4-2-1
node: dp.4.2.1
type: qa
step: 1
---
## Q
**动态规划 › 经典线性 DP › 最长递增子序列（LIS） › 基础**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你有一份日志，时间戳因为机器时钟漂移有些乱了。想挑出最多的一批记录，保持原来的先后次序，时间戳还严格递增，当作可信的点。最多能挑出几条？
- 做法：对每个长度只记「这个长度的递增子序列里，最小的结尾」。每来一条记录，二分找到它该替换的位置，或者接在末尾，最后的长度就是答案。
- LC 300：最长递增子序列，就是这个；`tails` 本身不是真子序列，只有长度可信。

**一句话。** `dfs(i)` 是以 `nums[i]` 结尾的最长递增子序列长度，等于 1 加上前面更小的 `nums[j]` 里最大的 `dfs(j)`，`O(n²)`；再用贪心加二分压到 `O(n log n)`：`tails[k]` 记长度 `k+1` 的递增子序列的最小结尾，新元素二分替换或追加。

**一眼认出。**
- 问最长的严格（或非严格）递增子序列
- 元素不必相邻，只要保持原来的顺序
- `n` 到 `10^5`，`O(n^2)` 过不了
- 要的是长度，不要求输出序列
- 看着像但不是：要求连续的是最长递增子数组，一次扫描就行

下图：`tails` 严格递增；新数二分到第一个 `>= x` 的位置，替换或追加。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 175">
<text x="10" y="22" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">nums = 10 9 2 5 3 7 101 18</text>
<text x="10" y="52" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">x = 3</text>
<rect x="70" y="34" width="40" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="90.0" y="51.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2</text>
<rect x="110" y="34" width="40" height="26" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="130.0" y="51.0" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">5</text>
<text x="240" y="52" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">替换</text>
<text x="10" y="84" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)"></text>
<rect x="70" y="66" width="40" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="90.0" y="83.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2</text>
<rect x="110" y="66" width="40" height="26" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="130.0" y="83.0" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">3</text>
<text x="10" y="116" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">x = 7</text>
<rect x="70" y="98" width="40" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="90.0" y="115.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2</text>
<rect x="110" y="98" width="40" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="130.0" y="115.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">3</text>
<rect x="150" y="98" width="40" height="26" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="170.0" y="115.0" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">7</text>
<text x="240" y="116" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">追加</text>
<text x="10" y="148" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">结束</text>
<rect x="70" y="130" width="40" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="90.0" y="147.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2</text>
<rect x="110" y="130" width="40" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="130.0" y="147.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">3</text>
<rect x="150" y="130" width="40" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="170.0" y="147.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">7</text>
<rect x="190" y="130" width="40" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="210.0" y="147.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">18</text>
<text x="240" y="134" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">长度 4 = 答案</text>
<text x="170" y="168" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">tails[k]：长 k+1 的子序列的最小结尾；bisect_left 找位置</text>
</svg>

**① 记忆化搜索。**

```python
def lis(nums):
    @cache
    def dfs(i):                  # 以 nums[i] 结尾的最长严格递增子序列长度
        res = 0
        for j in range(i):
            if nums[j] < nums[i]:        # 能接在 nums[j] 后面
                res = max(res, dfs(j))
        return res + 1           # 接在最好的 j 后面，或自己单独一个
    return max(map(dfs, range(len(nums))))    # 结尾可以是任何一个下标
```

**② 递推。** `dfs(i)` 换成 `f[i]`，`i` 从小到大填，答案是 `max(f)`。

```python
def lis(nums):
    f = [1] * len(nums)          # 出口：自己单独一个，长度 1
    for i, x in enumerate(nums):
        for j in range(i):
            if nums[j] < x:
                f[i] = max(f[i], f[j] + 1)
    return max(f)
```

**③ 贪心 + 二分。** 同样长度的子序列，结尾越小越好接，所以每个长度只留最小结尾；这些结尾严格递增，可以二分。

```python
def lis(nums):
    tails = []                   # tails[k]：长 k+1 的最小结尾，严格递增
    for x in nums:
        i = bisect_left(tails, x)    # 第一个 >= x 的位置；用 left 才是严格递增
        if i == len(tails):
            tails.append(x)      # 比所有结尾都大：长度加一
        else:
            tails[i] = x         # 让该长度的结尾更小
    return len(tails)
```

**要点。**
- 为什么对？：同样长度的子序列，结尾越小越容易往后接，所以每个长度只留最小结尾；这些结尾一定严格递增，才能二分。
- 非严格递增（允许相等）怎么改？：`bisect_left` 换成 `bisect_right`。
- 要还原序列怎么办？：用 ② 并记前驱下标，从 `f` 最大的位置回溯；`tails` 本身不是真子序列，只有长度可信。

**易错点。**
- 严格递增误用 `<=`（① ②）或 `bisect_right`（③）：`[7,7,7,7,7,7,7]` 得 `7`，应为 `1`。
- 把 `tails` 当成答案序列：`[4,5,1]` 的 `tails = [1,5]`，但 `1` 在 `5` 后面。

**它在哪儿。**
- **Git `--diff-algorithm=patience`：** Patience diff 先找两个文件里各只出现一次的公共行，在这些行上求最长递增子序列（用的是 patience sorting，也就是本卡的 `tails` 做法），再以它们为锚点处理两边的间隔。

**对应题目。** LC 300 最长递增子序列
