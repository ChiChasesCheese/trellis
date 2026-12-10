---
slug: majority-element-ii
---
## Q
**LC 229 多数元素 II**｜Medium

找出数组中所有出现次数超过 `⌊n/3⌋` 的元素，顺序任意。

## A
**一句话。** 摩尔投票：保留至多 `k - 1 = 2` 个候选，遇到 `3` 个互不相同的数就一起抵消，出现次数 `> n // 3` 的数必留在候选里，最后再数一遍确认。

```python
def majority_element(nums):
    k = 3
    cand = {}                    # 候选 -> 计数，至多 k-1 个
    for x in nums:
        if x in cand:
            cand[x] += 1
        elif len(cand) < k - 1:
            cand[x] = 1
        else:                    # k 个不同的数一起抵消
            for y in list(cand):
                cand[y] -= 1
                if cand[y] == 0:
                    del cand[y]
    need = len(nums) // k        # 再数一遍确认
    return [x for x in cand if nums.count(x) > need]
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`（候选至多 `2` 个）。

**易错点。**
- 阈值写成 `>=`：`[1,2,3,4]` 的候选 `4` 只出现 `1` 次，等于 `n // 3`，会返回 `[4]`，应为 `[]`。
- 不再数一遍就返回候选：`[1,2,3,4,5]` 得 `[4,5]`，应为 `[]`。
- 抵消时直接 `for y in cand` 遍历并 `del`：`[1,2,3]` 抛 `RuntimeError`，要遍历 `list(cand)`。

**追问。**
- 推广到超过 `n/k`？：把 `k` 换成参数，保留 `k-1` 个候选（Misra-Gries），空间 `O(k)`。
- 还有别的写法吗？：`Counter(nums)` 哈希计数，留下次数 `> n // 3` 的值，三行写完，空间 `O(n)`。

**同模式。** LC 169 多数元素、LC 347 前 K 个高频元素、LC 2404 出现最频繁的偶数元素
