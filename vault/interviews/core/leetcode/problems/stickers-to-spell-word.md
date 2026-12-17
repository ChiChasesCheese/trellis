---
slug: stickers-to-spell-word
---
## Q
**LC 691 贴纸拼词**｜Hard

每种贴纸数量无限，可剪下单个字母任意重排。求拼出 `target` 的最少贴纸数，做不到返回 `-1`（`len(target) <= 15`）。

## A
**一句话。** 状态压缩 DP：`dfs(mask)` 是 `target` 里 `mask` 位置已盖住时还要的最少贴纸数，每次只处理最低的未覆盖位置：枚举含这个字母的贴纸，能盖多少盖多少，转到 `new`。

**预处理（两种写法共用）。**

```python
def prepare(stickers, target):
    has = defaultdict(list)        # 字母 -> 含它的贴纸
    for s in stickers:
        cnt = Counter(s)
        for ch in cnt:
            has[ch].append(cnt)
    def paste(mask, cnt):          # 贴上一张贴纸后盖住的位置
        left, new = cnt.copy(), mask
        for i, ch in enumerate(target):
            if not new >> i & 1 and left[ch] > 0:
                left[ch] -= 1      # 能盖多少盖多少
                new |= 1 << i
        return new
    return has, paste
```

**① 记忆化搜索。**

```python
def min_stickers(stickers, target):
    has, paste = prepare(stickers, target)
    full = (1 << len(target)) - 1
    @cache
    def dfs(mask):                 # mask 位置已盖住，还要的最少贴纸数
        if mask == full:
            return 0
        low = (~mask & (mask + 1)).bit_length() - 1   # 最低的未覆盖位
        res = inf
        for cnt in has[target[low]]:   # 只试能盖住 low 的
            res = min(res, dfs(paste(mask, cnt)) + 1)
        return res
    ans = dfs(0)
    return -1 if ans == inf else ans
```

**② 递推。** `dfs(mask)` 换成 `f[mask]`，出口 `f[full] = 0`；`new > mask`，`mask` 从大到小填。

```python
def min_stickers(stickers, target):
    has, paste = prepare(stickers, target)
    full = (1 << len(target)) - 1
    f = [inf] * (1 << len(target))
    f[full] = 0                    # 出口 dfs(full) = 0
    for mask in range(full - 1, -1, -1):
        low = (~mask & (mask + 1)).bit_length() - 1
        for cnt in has[target[low]]:
            f[mask] = min(f[mask], f[paste(mask, cnt)] + 1)
    return -1 if f[0] == inf else f[0]
```

**复杂度。** 时间 `O(2^m·n·m)`；空间 `O(2^m)`（`m = len(target)`）。

**易错点。**
- 贪心选覆盖最多的贴纸：`["cf","bf","fffb","aaef"]`、`"ffccfc"` 贪心得 `4`，正确是 `3`。
- 忘了 `cnt.copy()`：原 `Counter` 被消耗，同一张贴纸第二次用已经是空的，`["ab"]`、`"aabb"` ② 得 `-1`，应为 `2`；① 的 `dfs(mask)` 转回自己，报 `RecursionError`。

**追问。**
- 为什么只处理最低未覆盖位？：每个位置迟早要被盖，固定顺序避免重复枚举。
- 怎么剪枝？：若一张贴纸的字母是另一张的子集，永远不更优，先删掉。

**同模式。** LC 464 我能赢吗、LC 698 划分为k个相等的子集、LC 847 访问所有节点的最短路径、LC 1125 最小的必要团队
