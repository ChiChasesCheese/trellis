---
slug: course-schedule-iv
---
## Q
**LC 1462 课程表 IV**｜Medium

`[a, b]` 表示选 `b` 前须先选 `a`，先修关系可以间接传递。对每个查询 `[u, v]`，回答 `u` 是否是 `v` 的先修课。

## A
**一句话。** Floyd 传递闭包：`f[i][j]` 表示 `i` 是 `j` 的先修课，三重循环 `k` 放最外层，经过中转点 `k` 就连上，`f[i][j] = f[i][j] or (f[i][k] and f[k][j])`；`n <= 100`，查询 `O(1)`。

```python
def check_if_prerequisite(num_courses, prereqs, queries):
    n = num_courses
    f = [[False] * n for _ in range(n)]
    for a, b in prereqs:
        f[a][b] = True               # a 是 b 的先修课
    for k in range(n):               # 中转点必须在最外层
        for i in range(n):
            for j in range(n):
                f[i][j] = f[i][j] or (f[i][k] and f[k][j])
    return [f[u][v] for u, v in queries]
```

**复杂度。** 时间 `O(n³ + q)`，空间 `O(n²)`。

**易错点。**
- 循环顺序写成 `i, j, k`：`k` 不在最外层会漏掉多次中转，`n=4`、先修 `[[1,2],[2,3],[3,0]]` 查 `[1,0]` 得 `False`，应为 `True`。
- 只看直接边（没跑三重循环）：链 `0→1→2` 查 `[0,2]` 得 `False`，应为 `True`。
- 查询方向读反 `f[v][u]`：先修 `[[0,1]]` 查 `[0,1]` 得 `False`，应为 `True`。

**追问。**
- 还有别的写法吗？：按拓扑序预处理，用整数位集 `pre[v]` 记每门课的全部先修课，`pre[v] |= pre[u] | (1 << u)`，`O(n·(n+E)/w)`；边很多、`n` 很大时更快。
- 图里可能有环？：先用强连通分量缩点，或直接用 Floyd，闭包照样正确。

**同模式。** LC 207 课程表、LC 210 课程表 II、LC 1334 阈值距离内邻居数最少的城市、LC 802 找到最终的安全状态
