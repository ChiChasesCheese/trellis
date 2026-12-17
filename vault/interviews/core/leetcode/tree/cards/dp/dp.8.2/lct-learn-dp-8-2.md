---
id: lct-learn-dp-8-2
node: dp.8.2
type: qa
step: 1
---
## Q
**动态规划 › 区间 DP › 区间 DP**｜学习卡

套路是什么？

## A
**场景。**
- 问题：一排气球，戳破一个能得到它和当前左右邻居相乘的金币，戳完后两边的邻居就变了。先戳谁，后面每一步的邻居都不一样。怎样把一大段拆成左右两段，让它们互不干扰？
- 做法：枚举这一段里「最后一个」被戳破的气球 `k`。它戳破时左右两段早已处理完，各自的边界始终在，两段互不影响。
- LC 312：戳气球，就是这个。
- LC 96：不同的二叉搜索树，枚举根，左右子树方案数相乘。
- LC 87：扰乱字符串，枚举切点，交换或不交换后左右两段各自判断。

**一句话。** 区间 DP 的通用拆法：枚举区间里「最后一个」被处理的元素（或切点）`k`，它把区间分成互不影响的左右两段，`f(i, j) = max/min/sum(f(i, k) + f(k, j) + 合并代价)`。

**一眼认出。**
- 在一段连续区间上操作，一次操作只动一个元素或一个切点，代价取决于它当前的左右邻居或区间两端
- 问最大、最小或方案数
- `n` 只有几百（`O(n³)` 能过）。「先做哪个」会改变邻居，改成「最后做哪个」才能把两段拆开

下图：LC 312，枚举开区间里最后一个处理的 `k`，它把区间拆成互不影响的两半。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 140">
<rect x="20" y="50" width="50" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="45.0" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">1</text>
<rect x="70" y="50" width="50" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="95.0" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">3</text>
<rect x="120" y="50" width="50" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="145.0" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="170" y="50" width="50" height="28" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="195.0" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">5</text>
<rect x="220" y="50" width="50" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="245.0" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">8</text>
<rect x="270" y="50" width="50" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="295.0" y="68.0" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">1</text>
<line x1="45.0" y1="34" x2="45.0" y2="48" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="45.0,48.0 42.0,41.7 48.0,41.7" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="45.0" y="30" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">i</text>
<line x1="195.0" y1="34" x2="195.0" y2="48" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="195.0,48.0 192.0,41.7 198.0,41.7" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="195.0" y="30" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">k 最后戳</text>
<line x1="295.0" y1="34" x2="295.0" y2="48" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="295.0,48.0 292.0,41.7 298.0,41.7" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="295.0" y="30" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">j</text>
<line x1="45.0" y1="84" x2="45.0" y2="90" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="195.0" y1="84" x2="195.0" y2="90" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="45.0" y1="84" x2="195.0" y2="84" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<text x="120.0" y="100" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">f(i, k)</text>
<line x1="195.0" y1="84" x2="195.0" y2="90" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="295.0" y1="84" x2="295.0" y2="90" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<line x1="195.0" y1="84" x2="295.0" y2="84" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<text x="245.0" y="100" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">f(k, j)</text>
<text x="170" y="122" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">k 最后戳破时邻居只剩 a[i]、a[j]：得 a[i]·a[k]·a[j]</text>
<text x="170" y="138" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">两侧互不影响，各自是更小的区间</text>
</svg>

**① 记忆化搜索。**

```python
def max_coins(nums):                 # LC 312 戳气球
    a = [1] + nums + [1]             # 两端补虚拟气球

    @cache
    def dfs(i, j):                   # 戳光开区间 (i, j) 的最大金币
        res = 0                      # 出口：区间里没有气球，得 0
        for k in range(i + 1, j):    # k 是最后一个戳破的
            # 此时 i、j 还在，所以 k 的邻居固定是 a[i]、a[j]
            res = max(res, dfs(i, k) + dfs(k, j)
                      + a[i] * a[k] * a[j])
        return res

    return dfs(0, len(a) - 1)
```

**② 递推。** `dfs(i, j)` 换成 `f[i][j]`，出口是初值 `0`；`dfs(i, k)`、`dfs(k, j)` 的区间更短，所以 `i` 从大到小、`j` 从小到大填。

```python
def max_coins(nums):
    a = [1] + nums + [1]
    m = len(a)
    f = [[0] * m for _ in range(m)]  # 出口 dfs(i, i + 1) = 0
    for i in range(m - 3, -1, -1):
        for j in range(i + 2, m):
            for k in range(i + 1, j):
                f[i][j] = max(f[i][j], f[i][k] + f[k][j]
                              + a[i] * a[k] * a[j])
    return f[0][m - 1]
```

**要点。**
- 为什么对？：若枚举「第一个戳破的」，剩下左右两段会因邻居改变而互相牵连；改成「最后一个」，左右两段各自的边界 `i`、`j` 始终存在，子问题互相独立。
- LC 96 怎么改？：计数型：枚举根 `i`，左右子树方案数相乘，`G(n) = Σ G(i - 1) * G(n - i)`，`G(0) = G(1) = 1`。
- LC 87 怎么改？：状态是两个等长子串（起点 `i1, i2`，长 `L`），枚举切点，不交换则左对左，交换则前段对后段；字符计数不同直接剪枝。
- 区间 DP 能压空间吗？：不能，`f[i][k]`、`f[k][j]` 要读整张表，所以只有 ① ②。

**易错点。**
- 枚举第一个戳破的：邻居随删除而变，子问题不独立，转移写不出来。
- 区间开闭不一致：开区间 `(i, j)` 时 `k` 取 `i + 1 .. j - 1`，结果在 `dfs(0, n + 1)`。
- 忘了补两端的 `1`：`[5]` 得 `0`，应为 `5`。
- ② 的 `i` 写成从小到大：`f[i][k]`、`f[k][j]` 还没填，`[3,1,5,8]` 得 `63`，应为 `167`。

**对应题目。** LC 312 戳气球、LC 664 奇怪的打印机、LC 96 不同的二叉搜索树、LC 87 扰乱字符串
