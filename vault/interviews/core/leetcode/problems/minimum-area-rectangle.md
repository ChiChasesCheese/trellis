---
slug: minimum-area-rectangle
---
## Q
**LC 939 最小面积矩形**｜Medium

平面上互不相同的点，求由这些点作顶点、边平行于坐标轴的矩形的最小面积，没有则返回 `0`。

## A
**一句话。** 点放进哈希集合，只枚举「左下、右上」这一种对角线（`x1 < x2` 且 `y1 < y2`），另外两个角由它们唯一确定，查表即可，每个矩形恰好数一次。

```python
def min_area_rect(points):
    seen = {tuple(p) for p in points}  # 列表不可哈希
    best = float("inf")
    for x1, y1 in seen:
        for x2, y2 in seen:      # 左下、右上当对角线
            if x1 < x2 and y1 < y2:
                if (x1, y2) in seen and (x2, y1) in seen:
                    best = min(best, (x2 - x1) * (y2 - y1))
    return 0 if best == float("inf") else best
```

**复杂度。** 时间 `O(n²)`，空间 `O(n)`。

**易错点。**
- 漏写 `x1 < x2 and y1 < y2`：同 `x` 的两点，另两角就是它们自己，被当成面积 `0` 的矩形，示例 1 得 `0`，应为 `4`。
- 只写 `x1 < x2`：左上、右下的对角线也被枚举到，`(x2 - x1) * (y2 - y1)` 是负数，示例 1 得 `-4`，应为 `4`。
- 直接 `set(points)`：元素是列表，抛 `TypeError`。
- 没有矩形时直接返回 `best`：`[[1,1],[2,2]]` 得 `inf`，应为 `0`。

**追问。**
- 点数到 `10^5` 怎么办？：按列扫描，同列每对 `(y1,y2)` 记录上次出现的列 `x`，再遇到同一对就成矩形。
- 边不必平行于坐标轴（LC 963）？：中点相同、长度相同的两条线段构成矩形，按（中点，长度）分组，仍是 `O(n²)`。
- 还有别的写法吗？：`combinations(pts, 2)` 当对角线配一个生成器，`min(areas, default=0)` 省掉 `inf` 判断，但要自己排除共线的点对（`x1 != x2 and y1 != y2`），两种对角线各数一次。

**同模式。** LC 963 最小面积矩形 II、LC 750 角矩形的数量、LC 593 有效的正方形、LC 149 直线上最多的点数
