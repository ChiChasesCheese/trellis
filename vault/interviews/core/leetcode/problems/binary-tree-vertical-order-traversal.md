---
slug: binary-tree-vertical-order-traversal
---
## Q
**LC 314 二叉树的垂直遍历**｜Medium

给二叉树，按列从左到右返回结点值；同一列内从上到下，同一行同一列则从左到右。根所在列为第 0 列，向左一步列号减 1，向右加 1。

## A
**一句话。** 先序 DFS 给每个结点带上行号、列号，收集 `(col, row, val)`；按 `(col, row)` 稳定排序，同行同列保持先序（自左而右）；再按列切段。

**图解。** 每个结点标出列号，同列的结点从上到下收进同一个桶。

```mermaid
flowchart TB
    n3["3 · 列 0"] --> n9["9 · 列 -1"]
    n3 --> n20["20 · 列 1"]
    n20 --> n15["15 · 列 0"]
    n20 --> n7["7 · 列 2"]
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class n3,n15 hot
```

```python
def vertical_order(root):
    nodes = []

    def dfs(node, row, col):
        if node is None:
            return
        nodes.append((col, row, node.val))
        dfs(node.left, row + 1, col - 1)
        dfs(node.right, row + 1, col + 1)

    dfs(root, 0, 0)
    # 只按 (列, 行) 排，不比值；sort 稳定，同格保持先序
    nodes.sort(key=lambda t: (t[0], t[1]))
    # groupby 把相邻同列的切成一组
    return [[v for _, _, v in g]
            for _, g in groupby(nodes, key=itemgetter(0))]
```

**复杂度。** 时间 `O(n log n)`，空间 `O(n)`。

**易错点。**
- 只按列分桶、不排行：`[1,2,3,null,5,null,null,null,6]` 的最后一列应为 `[3,6]`，先序先走到深处的 `6`，得 `[6,3]`。
- 排序时带上值：`nodes.sort()` 同行同列会按值排，这是 LC 987 的规则；这里 `[1,2,3,4,6,5,7]` 应得 `[[4],[2],[1,6,5],[3],[7]]`，按值排会得 `[1,5,6]`。
- 空树：`nodes` 为空，`groupby` 得 `[]`，不用特判。

**追问。**
- 还有别的写法吗？：BFS 带列号，层序天然「从上到下、从左到右」，直接 `defaultdict(list)` 追加，不用比行号；记下最小、最大列号可免去按列号排序，`O(n)`。
- 同行同列要按值排序怎么办？：这是 LC 987，`nodes.sort()` 不带 `key`。

**同模式。** LC 987 二叉树的垂序遍历、LC 102 二叉树的层序遍历、LC 429 N 叉树的层序遍历
