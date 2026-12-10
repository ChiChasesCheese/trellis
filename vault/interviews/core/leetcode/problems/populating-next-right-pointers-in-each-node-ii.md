---
slug: populating-next-right-pointers-in-each-node-ii
---
## Q
**LC 117 填充每个节点的下一个右侧节点指针 II**｜Medium

给任意二叉树，让每个节点的 `next` 指向同层右侧相邻节点，没有则为 `NULL`。

## A
**一句话。** 按「右、左」的顺序遍历树，同层节点恰好从右往左被处理；每层记一个 `prev[d]`（这层最近处理的节点），当前节点的 `next` 接到它，再让它成为新的 `prev[d]`。

```python
def connect(root):
    prev = []                        # prev[d]：第 d 层最近处理的节点

    def dfs(node, d):                # 先右后左：同层从右往左处理
        if node is None:
            return
        if d == len(prev):
            prev.append(None)        # 这层第一次来：最右的节点
        node.next = prev[d]          # prev[d] 恰好是它的右邻
        prev[d] = node               # 当前节点成为这层的新链表头
        dfs(node.right, d + 1)
        dfs(node.left, d + 1)

    dfs(root, 0)
    return root
```

**复杂度。** 时间 `O(n)`，空间 `O(h)`（递归栈和 `prev`）。

**易错点。**
- 套用完美二叉树的 `node.right.next = node.next.left`：`[1,2,3,4,5,null,7]` 里 `3` 没有左孩子，`5.next` 会变 `None` 而不是 `7`。
- 先左后右遍历：同层从左往右处理，`next` 接到了左邻，`[1,2,3]` 得 `3.next = 2`，应为 `2.next = 3`、`3.next = None`。
- 只用一个 `prev` 不分层：`[1,2,3]` 里 `3.next` 会指向上一层的 `1`，应为 `None`，所以要按深度 `d` 各记一个。

**追问。**
- 要 `O(1)` 额外空间？：用已连好的 `next` 当队列，一个哨兵头串起下一层，逐层向右走。
- 还有别的写法吗？：逐层处理，每层存成列表，同层相邻节点两两连 `next`，再用推导式展开下一层，写法短，空间 `O(w)`。
- 完美二叉树（LC 116）有何不同？：左右孩子位置固定，`node.right.next = node.next.left` 即可。

**同模式。** LC 116 填充每个节点的下一个右侧节点指针、LC 102 二叉树的层序遍历、LC 199 二叉树的右视图、LC 637 二叉树的层平均值
