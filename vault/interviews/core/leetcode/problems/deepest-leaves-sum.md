---
slug: deepest-leaves-sum
---
## Q
**LC 1302 层数最深叶子节点的和**｜Medium

二叉树，返回最深一层叶子节点的值之和。

## A
**一句话。** 队列 BFS，每轮先用 `len(q)` 固定本层节点数，每层重新累加 `total`，循环结束时留下的就是最深一层的和。

```python
def deepest_leaves_sum(root):
    q = deque([root])
    while q:
        total = 0                    # 本层的和
        for _ in range(len(q)):      # 快照：本层节点数
            node = q.popleft()
            total += node.val
            if node.left:
                q.append(node.left)  # 孩子属于下一层
            if node.right:
                q.append(node.right)
    return total                     # 最后一轮留下的是最深一层的和
```

**复杂度。** 时间 `O(n)`，空间 `O(w)`（`w` 为最宽一层）。

**易错点。**
- `total = 0` 写在 `while` 外面：每层的和累加在一起，`[1,2,3]` 得 `6`，应为 `5`。
- 内层写成 `while q` 不固定本层个数：所有节点挤进同一层，`[1,2,3]` 同样得 `6`，应为 `5`。

**追问。**
- 还有别的写法吗？：前序 DFS 带深度，遇到更深的层就重置累加和、同层则累加，`O(h)` 空间，但要 `nonlocal` 两个变量。
- 最深叶子的最近公共祖先（LC 865）？：后序返回 `(深度, 节点)`，左右深度相同则当前节点是答案。

**同模式。** LC 104 二叉树的最大深度、LC 102 二叉树的层序遍历、LC 513 找树左下角的值、LC 865 具有所有最深节点的最小子树
