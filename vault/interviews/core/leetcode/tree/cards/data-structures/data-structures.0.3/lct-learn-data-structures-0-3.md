---
id: lct-learn-data-structures-0-3
node: data-structures.0.3
type: qa
step: 1
---
## Q
**常用数据结构 › 常用枚举技巧 › 遍历对角线**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在写 JPEG 编码器，一个 8×8 的系数块要沿斜线一条条读成一维序列，让低频排前面、高频的一长串 0 排在末尾。
- 做法：不手写撞墙转向，按 `i + j` 分组：`i + j` 相同的格子就是同一条反对角线，一条条走完，相邻两条方向相反，所以偶数条要反转。
- LC 498：对角线遍历就是这个读法，矩阵不一定是方阵，斜线共 `m + n - 1` 条。

**一句话。** 同一条斜线上的格子有个不变量：`／` 方向的斜线（反对角线）上 `i + j` 相同，`＼` 方向的斜线（主对角线）上 `i - j` 相同。按这个值分组，就能一条条斜线走完。

**一眼认出。**
- 「对角线」「斜着走」「之字形读出」
- 同一条斜线上 `i + j`（或 `i - j`）相同
- 矩阵不一定是方阵。看着像模拟转向，其实按斜线分组更不容易错

下图：格子里写的是 `i + j` 和 `i - j`；值相同的格子连成一条对角线。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 175">
<rect x="20" y="30" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="36" y="50" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">0</text>
<rect x="52" y="30" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="68" y="50" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="84" y="30" width="32" height="32" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="100" y="50" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">2</text>
<rect x="116" y="30" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="132" y="50" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">3</text>
<rect x="20" y="62" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="36" y="82" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="52" y="62" width="32" height="32" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="68" y="82" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">2</text>
<rect x="84" y="62" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="100" y="82" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">3</text>
<rect x="116" y="62" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="132" y="82" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">4</text>
<rect x="20" y="94" width="32" height="32" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="36" y="114" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">2</text>
<rect x="52" y="94" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="68" y="114" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">3</text>
<rect x="84" y="94" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="100" y="114" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">4</text>
<rect x="116" y="94" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="132" y="114" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">5</text>
<text x="84" y="18" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">i + j（反对角线）</text>
<rect x="190" y="30" width="32" height="32" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="206" y="50" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">0</text>
<rect x="222" y="30" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="238" y="50" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">-1</text>
<rect x="254" y="30" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="270" y="50" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">-2</text>
<rect x="286" y="30" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="302" y="50" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">-3</text>
<rect x="190" y="62" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="206" y="82" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="222" y="62" width="32" height="32" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="238" y="82" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">0</text>
<rect x="254" y="62" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="270" y="82" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">-1</text>
<rect x="286" y="62" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="302" y="82" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">-2</text>
<rect x="190" y="94" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="206" y="114" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2</text>
<rect x="222" y="94" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="238" y="114" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1</text>
<rect x="254" y="94" width="32" height="32" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="270" y="114" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">0</text>
<rect x="286" y="94" width="32" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="302" y="114" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">-1</text>
<text x="254" y="18" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">i - j（主对角线）</text>
<text x="84" y="150" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">i+j = 2：同一条 ／ 斜线</text>
<text x="254" y="150" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">i-j = 0：同一条 ＼ 斜线</text>
<text x="170" y="170" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">同一条线上的格子，这个值相同</text>
</svg>

**例子。** LC 498，`mat = [[1,2,3],[4,5,6],[7,8,9]]`，要的顺序是 `1,2,4,7,5,3,6,8,9`：从左上角出发，第一条斜线往右上走，下一条往左下走，交替。

| `k = i + j` | 按 `i` 从小到大收集 | 输出 |
|---|---|---|
| 0 | `1` | `1` |
| 1 | `2, 4` | `2, 4`（往左下，不反转） |
| 2 | `3, 5, 7` | `7, 5, 3`（往右上，反转） |
| 3 | `6, 8` | `6, 8` |
| 4 | `9` | `9` |

`i` 从小到大，就是从右上往左下走（行号变大、列号变小）。题目要偶数条往右上走，所以偶数条反转。

```python
def diagonal_order(mat):
    m, n = len(mat), len(mat[0])
    res = []
    for k in range(m + n - 1):       # k = i + j，共 m+n-1 条
        lo = max(0, k - n + 1)       # i 的取值范围，j = k - i 也要在界内
        hi = min(k, m - 1)
        # i 从小到大收集：从右上往左下走
        line = [mat[i][k - i] for i in range(lo, hi + 1)]
        if k % 2 == 0:   # 偶数条要从左下往右上：反转
            line.reverse()
        res += line
    return res
```

**要点。**
- 为什么对？：`i + j = k` 的格子就是一条斜线，`i` 从 `max(0, k-n+1)` 到 `min(k, m-1)` 取遍，`j = k - i` 自动落在合法范围。
- 主对角线怎么改？：用 `i - j` 分组，范围是 `-(n-1) .. m-1`，用字典或加偏移 `n - 1`。
- 要按顺序弹格子怎么改？：直接在 `i, j` 上走，撞墙时按方向换向，但分组写法更不容易错。

**易错点。**
- 方向与奇偶：第 0 条只有一格，方向看第 2 条：`7 → 5 → 3`，往右上。所以偶数条往右上、奇数条往左下；按 `i` 从小到大收集是往左下，偶数条要反转。
- 范围写成 `range(0, k + 1)`：`i` 超出行数或 `j` 超出列数会越界，`[[1,2,3]]` 就会出错。
- 非方阵：`m != n` 时斜线条数是 `m + n - 1`，别用 `2n - 1`。

**它在哪儿。**
- **JPEG 基线编码（ITU-T T.81）：** 量化后的 8×8 DCT 系数按 zig-zag 次序读成一维序列：沿反对角线（`i + j` 相同）从左上走到右下，相邻两条方向相反。这样低频系数在前，高频的大批 0 集中在末尾，便于游程编码。

**对应题目。** LC 498 对角线遍历
