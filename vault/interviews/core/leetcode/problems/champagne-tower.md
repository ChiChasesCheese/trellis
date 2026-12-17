---
slug: champagne-tower
---
## Q
**LC 799 香槟塔**｜Medium

香槟塔第 `r` 层有 `r + 1` 个杯子，容量 1 杯；顶杯倒入 `poured` 杯，溢出的部分平分流向下一层左右两杯。返回第 `query_row` 行第 `query_glass` 个杯子的盛满比例。

## A
**一句话。** `dfs(r, c)` 是流经第 `r` 行第 `c` 杯的总量（可以超过 1）：上一行左上、正上两杯各把超出 1 的部分分一半过来；答案取 `min(1, 流经量)`。

**① 记忆化搜索。**

```python
def champagne_tower(poured, query_row, query_glass):
    @cache
    def dfs(r, c):                # 流经第 r 行第 c 杯的总量
        if c < 0 or c > r:
            return 0.0            # 这一行没有这个杯子
        if r == 0:
            return poured         # 出口：顶杯
        # 左上、正上两杯各把溢出（超出 1 的部分）的一半倒进来
        return (max(dfs(r - 1, c - 1) - 1, 0) + max(dfs(r - 1, c) - 1, 0)) / 2
    return min(1.0, dfs(query_row, query_glass))
```

**② 递推。** `dfs(r, c)` 换成 `f[r][c]`，出口变成顶杯，`r` 从小到大填。

```python
def champagne_tower(poured, query_row, query_glass):
    f = [[0.0] * (r + 1) for r in range(query_row + 1)]
    f[0][0] = poured              # 出口 dfs(0, 0) = poured
    for r in range(1, query_row + 1):
        for c in range(r + 1):
            left = max(f[r - 1][c - 1] - 1, 0) if c > 0 else 0   # 左上
            right = max(f[r - 1][c] - 1, 0) if c < r else 0      # 正上
            f[r][c] = (left + right) / 2
    return min(1.0, f[query_row][query_glass])
```

**③ 空间优化。** 每行只读上一行，只留一行，往下一行推一次溢出。

```python
def champagne_tower(poured, query_row, query_glass):
    row = [poured]                # 当前行每杯的流经量
    for _ in range(query_row):
        nxt = [0.0] * (len(row) + 1)      # 下一行比这一行多一个杯子
        for c, v in enumerate(row):
            over = (v - 1) / 2            # 超出 1 的部分平分给左右两杯
            if over > 0:
                nxt[c] += over
                nxt[c + 1] += over
        row = nxt
    return min(1.0, row[query_glass])
```

**复杂度。** 时间 `O(R^2)`；空间 ① ② `O(R^2)`，③ `O(R)`。

**易错点。**
- 把每杯限制到 1 再往下传：溢出量丢了，要保留总流量，返回时才 `min`。
- 溢出量不除以 2：左右两杯各拿一整份，`(4, 2, 1)` 得 `1.0`，应为 `0.5`。
- ③ 的 `nxt` 只开 `len(row)` 个：最后一个杯子往右溢出时 `IndexError`。
- ① 漏了 `@cache`：同一个 `dfs(r, c)` 被反复算，`query_row=20` 要调用 `1041351` 次。

**追问。**
- 只想问某一杯时能少算吗？：① 只会算到它上方的杯子，② ③ 要把前面每行都填满。

**同模式。** LC 118 杨辉三角、LC 120 三角形最小路径和、LC 688 骑士在棋盘上的概率、LC 837 新 21 点
