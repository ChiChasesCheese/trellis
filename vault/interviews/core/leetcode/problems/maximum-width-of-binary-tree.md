---
slug: maximum-width-of-binary-tree
---
## Q
**LC 662 二叉树最大宽度**｜Medium

一层的宽度是该层最左与最右非空节点之间的长度（中间的 `null` 也计入）。求所有层的最大宽度。

## A
**一句话。** 按堆的方式给节点编号（左 `2i`、右 `2i+1`）做队列 BFS，每轮先用 `len(q)` 固定本层节点数，宽度为本层最右减最左编号加一，每层归零防止膨胀。

```python
def width_of_binary_tree(root):
    ans = 0
    q = deque([(root, 0)] if root else [])   # (节点, 层内编号)
    while q:
        base = q[0][1]               # 本层最左编号，用来归零
        ans = max(ans, q[-1][1] - base + 1)
        for _ in range(len(q)):      # 快照：本层节点数
            node, idx = q.popleft()
            idx -= base              # 从 0 起编，防止编号逐层翻倍变得过大
            if node.left:
                q.append((node.left, 2 * idx))      # 堆式编号：左 2i，右 2i + 1
            if node.right:
                q.append((node.right, 2 * idx + 1))
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 只数每层节点个数：`[1,3,2,5,3,null,9]` 得 `3`，应为 `4`，中间空位没计入。
- 宽度漏掉 `+ 1`：少算 1。
- 不归零：编号长成大整数，运算变慢，在 Java / C++ 里还会溢出。

**追问。**
- 还有别的写法吗？：不用队列，每层是 `(节点, 编号)` 的列表，用 `nxt` 列表重建下一层，写法短但每轮重建列表。
- 用 DFS 怎么做？：先序遍历，字典 `first[depth]` 记每层第一次见到的编号，宽度为 `idx - first[depth] + 1`。

**同模式。** LC 102 二叉树的层序遍历、LC 515 在每个树行中找最大值、LC 919 完全二叉树插入器、LC 958 二叉树的完全性检验
