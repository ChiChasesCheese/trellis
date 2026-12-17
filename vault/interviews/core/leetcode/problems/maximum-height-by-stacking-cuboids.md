---
slug: maximum-height-by-stacking-cuboids
---
## Q
**LC 1691 堆叠长方体的最大高度**｜Hard

`n` 个长方体可任意旋转，`i` 能放在 `j` 上当且仅当三维都不大于 `j`。选一个子集堆叠，求最大总高度。

## A
**一句话。** 每个长方体三边升序、最长边当高，整体字典序排序后做带权 LIS：`dfs(i)` 是以第 `i` 个长方体为底的最大高度，等于它的高度加上能放在它上面的 `dfs(j)` 的最大值。

**① 记忆化搜索。**

```python
def max_height(cuboids):
    boxes = sorted(sorted(c) for c in cuboids)  # 先内部再整体
    @cache
    def dfs(i):                  # 以 boxes[i] 为底的最大高度
        res = 0
        for j in range(i):
            if all(a <= b for a, b in zip(boxes[j], boxes[i])):    # j 能放在 i 上
                res = max(res, dfs(j))
        return res + boxes[i][2]       # 最长边当高
    return max(map(dfs, range(len(boxes))))
```

**② 递推。** `dfs(i)` 换成 `f[i]`，`i` 从小到大填，答案是 `max(f)`。

```python
def max_height(cuboids):
    boxes = sorted(sorted(c) for c in cuboids)
    f = [box[2] for box in boxes]    # 出口：只有自己
    for i, box in enumerate(boxes):
        for j in range(i):
            if all(a <= b for a, b in zip(boxes[j], box)):
                f[i] = max(f[i], f[j] + box[2])
    return max(f)
```

**复杂度。** 时间 `O(n²)`，空间 `O(n)`。

**易错点。**
- 忘了先给每个长方体内部排序：示例 1 得 `65`，应为 `190`。
- 只内部排序不整体排序：`[[4,5,5],[4,4,2]]` 得 `5`，应为 `9`。
- 把每个长方体的全部排列展开成独立项：同一个箱子被叠多次，`[[1,1,1]]` 得 `6`，应为 `1`。

**追问。**
- 要输出具体方案？：多存 `prev[i]`，最后沿它回溯。
- `n` 到 `10^5` 怎么办？：三维偏序，用 CDQ 分治加树状数组，`O(n log² n)`。

**同模式。** LC 354 俄罗斯套娃信封、LC 300 最长递增子序列、LC 646 最长数对链、LC 368 最大整除子集
