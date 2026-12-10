---
slug: top-k-frequent-elements
---
## Q
**LC 347 前 K 个高频元素**｜Medium

返回数组中出现频率前 `k` 高的元素，顺序任意，要求优于 `O(n log n)`。

## A
**一句话。** 计数后用大小为 `k` 的小根堆装 `(次数, 值)`：超出 `k` 个就弹掉次数最少的，剩下的就是前 `k` 高频。

```python
def top_k_frequent(nums, k):
    h = []                            # 小根堆，装 (次数, 值)
    for x, c in Counter(nums).items():
        heappush(h, (c, x))
        if len(h) > k:
            heappop(h)                # 踢掉次数最少的
    return [x for _, x in h]
```

**复杂度。** 时间 `O(n log k)`，空间 `O(n)`。

**易错点。**
- 用大根堆留 `k` 个：弹掉的是次数最多的，`[1,1,1,2,2,3]`、`k=2` 得 `[2,3]`，应为 `[1,2]`。
- `nlargest(k, count)` 不带 `key`：按元素值取最大，同样得 `[3,2]`，要 `key=count.get`。

**追问。**
- 数据放不下内存？：按哈希分片各自统计 Top-K 再合并，近似用 Count-Min Sketch 加堆。
- 同频次要按字典序？：改成 `sorted(count, key=lambda x: (-count[x], x))`。
- 还有别的写法吗？：按次数分桶，下标是次数（最大 `n`，桶要开 `n + 1` 个），从高频桶往低频桶取够 `k` 个，`O(n)`。

**同模式。** LC 215 数组中的第 K 个最大元素、LC 692 前 K 个高频单词、LC 973 最接近原点的 K 个点、LC 451 根据字符出现频率排序
