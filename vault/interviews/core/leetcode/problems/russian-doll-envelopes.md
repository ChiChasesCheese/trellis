---
slug: russian-doll-envelopes
---
## Q
**LC 354 俄罗斯套娃信封问题**｜Hard

信封 `[w, h]` 宽和高都严格小于另一个才能放进去（不许旋转）。求最多能套几层。

## A
**一句话。** 宽升序、同宽高降序排序后，问题变成对高度求严格最长递增子序列（LIS）：`dfs(i)` 是以第 `i` 个信封结尾的最多层数，`O(n²)`；再用 `tails` 加二分压到 `O(n log n)`。

**① 记忆化搜索。**

```python
def max_envelopes(envelopes):
    # 同宽高降序：同宽的不可能同时进严格递增序列
    envelopes.sort(key=lambda e: (e[0], -e[1]))
    hs = [h for _, h in envelopes]
    @cache
    def dfs(i):                  # 以第 i 个信封结尾的最多层数
        res = 0
        for j in range(i):
            if hs[j] < hs[i]:    # 宽已经不大于，只看高
                res = max(res, dfs(j))
        return res + 1
    return max(map(dfs, range(len(hs))))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，`i` 从小到大填，答案是 `max(f)`。

```python
def max_envelopes(envelopes):
    envelopes.sort(key=lambda e: (e[0], -e[1]))
    hs = [h for _, h in envelopes]
    f = [1] * len(hs)            # 出口：只有自己，一层
    for i, h in enumerate(hs):
        for j in range(i):
            if hs[j] < h:
                f[i] = max(f[i], f[j] + 1)
    return max(f)
```

**③ 贪心 + 二分。** 每个层数只留最小的结尾高度，这些结尾严格递增，可以二分。

```python
def max_envelopes(envelopes):
    envelopes.sort(key=lambda e: (e[0], -e[1]))
    tails = []           # tails[k]：长 k+1 的 LIS 的最小结尾
    for _, h in envelopes:
        k = bisect_left(tails, h)    # 严格递增：相等要替换
        if k == len(tails):
            tails.append(h)
        else:
            tails[k] = h
    return len(tails)
```

**复杂度。** 时间 ① ② `O(n²)`，③ `O(n log n)`；空间 `O(n)`。

**易错点。**
- 同宽时高度升序：`[[1,3],[1,4],[1,5]]` 得 `3`，应为 `1`。
- `bisect_right` 代替 `bisect_left`：`[[1,1],[2,1]]` 得 `2`，应为 `1`。

**追问。**
- 允许旋转？：先把每个信封规范成 `w <= h`，其余不变。
- 为什么 `tails` 里不是真实的链？：它只记每种长度的最小结尾，长度对，内容不一定是一条合法链。

**同模式。** LC 300 最长递增子序列、LC 646 最长数对链、LC 673 最长递增子序列的个数、LC 1626 无矛盾的最佳球队
