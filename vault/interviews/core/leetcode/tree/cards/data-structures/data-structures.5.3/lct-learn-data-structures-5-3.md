---
id: lct-learn-data-structures-5-3
node: data-structures.5.3
type: qa
step: 1
---
## Q
**常用数据结构 › 堆（优先队列） › 第 K 小/大**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在做社交 App 的首页：关注了 500 个人，每个人的帖子各自按时间排好，首页只显示最新的 20 条。
- 做法：堆里只放每个人时间线上当前最新的那一条，弹出最新的一条展示，再把同一个人的上一条补进来，弹 20 次就够，不用合并 500 条。
- LC 355：设计推特，就是这个首页，取自己和关注者各自的最新推文，取满 10 条。
- LC 373：两个升序数组里和最小的 `k` 对，每个 `a[i]` 对应的一串和本身升序，堆里放每串的当前头。

**一句话。** 前 `k` 个最小元素不需要全排序：把若干条升序序列的「当前头」放进小根堆，每弹出一个最小值，就把它所在序列的下一个补进来，弹 `k` 次即得。

**一眼认出。**
- 「第 `k` 小/大」「前 `k` 个」
- 有很多条各自已排序的来源（链表、矩阵的每一行、`a[i] + b[j]` 的每个 `i`），要从中取最小的 `k` 个
- `k` 远小于总量。看着像但不同：一堆无序数据只要第 `k` 大，用大小为 `k` 的堆，不必有「多条有序来源」

下图：每行是一条升序序列，堆里只放各行的当前头；弹出一个就补同一行的下一个。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 170">
<text x="20" y="22" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">a[i] + b[j]（a = 1,7,11；b = 2,4,6）</text>
<text x="24" y="53" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">i=0</text>
<rect x="44" y="34" width="40" height="28" rx="3" fill="none" style="stroke:var(--dim,#6b7280)" stroke-width="1.2" stroke-dasharray="4 3"/>
<text x="64" y="52" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">3</text>
<rect x="84" y="34" width="40" height="28" rx="3" fill="none" style="stroke:var(--dim,#6b7280)" stroke-width="1.2" stroke-dasharray="4 3"/>
<text x="104" y="52" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--dim,#6b7280)">5</text>
<rect x="124" y="34" width="40" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="144" y="52" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">7</text>
<text x="24" y="89" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">i=1</text>
<rect x="44" y="70" width="40" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="64" y="88" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">9</text>
<rect x="84" y="70" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="104" y="88" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">11</text>
<rect x="124" y="70" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="144" y="88" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">13</text>
<text x="24" y="125" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">i=2</text>
<rect x="44" y="106" width="40" height="28" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="64" y="124" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">13</text>
<rect x="84" y="106" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="104" y="124" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">15</text>
<rect x="124" y="106" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="144" y="124" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">17</text>
<text x="104" y="158" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">每行自身升序；虚线 = 已弹出</text>
<rect x="210" y="60" width="110" height="56" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="265" y="80" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">堆：每行当前头</text>
<text x="265" y="100" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">7  9  13</text>
<line x1="168" y1="48" x2="208" y2="70" stroke-width="1.2" style="stroke:var(--accent,#3b6fd4)"/>
<polygon points="208.0,70.0 201.0,69.6 203.9,64.3" style="fill:var(--accent,#3b6fd4);stroke:var(--accent,#3b6fd4)" stroke-width="0.5"/>
<text x="265" y="136" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">弹 5 后补同行的 7</text>
</svg>

```python
def k_smallest_pairs(a, b, k):       # a、b 升序，求和最小的 k 对
    # 序列 i：a[i] + b[0], a[i] + b[1], ... 本身升序
    h = [(a[i] + b[0], i, 0) for i in range(min(k, len(a)))]
    heapify(h)                       # 前 k 个 a 足够，其余必然更大
    res = []
    while h and len(res) < k:
        _, i, j = heappop(h)         # 当前最小的一对
        res.append([a[i], b[j]])
        if j + 1 < len(b):           # 同一序列的下一个进堆
            heappush(h, (a[i] + b[j + 1], i, j + 1))
    return res
```

**要点。**
- 为什么对？：每条序列内部升序，堆里始终有每条序列的最小未取元素，所以堆顶就是全局最小未取元素；`O(k log k)`，不用生成 `m * n` 对。
- 第 K 大数、前 K 个怎么改？：维护大小为 `k` 的小根堆，新元素比堆顶大就替换，最后堆顶就是第 `k` 大；LC 347 堆里放 `(次数, 值)`，LC 973 要最小的 `k` 个，改用大根堆踢掉最远的。
- 有序矩阵第 K 小怎么改？：每行是一条升序序列，初始放每行（或前 `k` 行）的第一个元素，同样弹 `k` 次。
- LC 692 怎么改？：同次数要字典序小的在前，`(次数, 单词)` 的小根堆没法反着比字符串；先 `sorted(count)` 排好字典序，再用稳定的 `nlargest(k, …, key=count.get)` 取前 `k` 个。
- LC 355 怎么改？：每个人的推文按时间由新到旧就是一条序列，把自己和关注者各自最新的一条放进大根堆，弹出一条补同一人的前一条，取满 10 条。

**易错点。**
- 初始放全部 `m * n` 对：会爆时间和内存，只放每条序列的头。
- 序列长度不足：`j + 1 < len(b)` 要判断，否则越界。
- 求第 K 大却用大根堆装全部元素：`O(n log n)`，用大小为 `k` 的小根堆才是 `O(n log k)`。

**它在哪儿。**
- **CPython `heapq.nsmallest` / `nlargest`：** 取前 `n` 个时用大小为 `n` 的堆扫一遍，新元素比堆里最差的更好就替换，`O(N log n)`，不用整体排序。
- **CPython `heapq.merge`：** 把 k 个已排序的迭代器各出一个头放进堆，弹出最小的，再用同一个迭代器的下一个替换；结果惰性产出，只取前几个就只读很少的元素。与本卡「堆里放每条来源的当前头」同一做法。
- **Lucene 收集搜索结果（`TopScoreDocCollector`）：** 用大小为 `numHits` 的堆（旧版本是 `HitQueue` 优先队列），堆顶是目前留下来的里得分最低的，新文档得分更高才替换，所以不用给全部命中排序。

**对应题目。** LC 373 查找和最小的 K 对数字、LC 347 前 K 个高频元素、LC 692 前 K 个高频单词、LC 973 最接近原点的 K 个点、LC 355 设计推特
